"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState, useCallback } from "react"

type FarcasterUser = {
  fid: number
  username?: string
  displayName?: string
  pfpUrl?: string
}

type FarcasterClient = {
  platformType?: "web" | "mobile"
  clientFid: number
  added: boolean
  safeAreaInsets?: {
    top: number
    bottom: number
    left: number
    right: number
  }
  notificationDetails?: {
    url: string
    token: string
  }
}

type FarcasterContextType = {
  user: FarcasterUser | null
  client: FarcasterClient | null
  isReady: boolean
  isInMiniApp: boolean
  addMiniApp: () => Promise<void>
  viewCast: (hash: string) => Promise<void>
  viewProfile: (fid: number) => Promise<void>
  composeCast: (text: string, embeds?: string[]) => Promise<void>
  sendToken: (recipientFid: number, amount: string) => Promise<void>
  getMutedFids: () => Promise<number[]>
}

const FarcasterContext = createContext<FarcasterContextType>({
  user: null,
  client: null,
  isReady: false,
  isInMiniApp: false,
  addMiniApp: async () => {},
  viewCast: async () => {},
  viewProfile: async () => {},
  composeCast: async () => {},
  sendToken: async () => {},
  getMutedFids: async () => [],
})

export function useFarcaster() {
  return useContext(FarcasterContext)
}

// Store SDK reference
let sdkInstance: typeof import("@farcaster/miniapp-sdk").sdk | null = null

export function FarcasterProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FarcasterUser | null>(null)
  const [client, setClient] = useState<FarcasterClient | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isInMiniApp, setIsInMiniApp] = useState(false)

  useEffect(() => {
    async function initFarcaster() {
      try {
        const { sdk } = await import("@farcaster/miniapp-sdk")
        sdkInstance = sdk

        // Check if we're in a mini app context
        const context = sdk.context

        if (context?.user) {
          setIsInMiniApp(true)
          setUser({
            fid: context.user.fid,
            username: context.user.username,
            displayName: context.user.displayName,
            pfpUrl: context.user.pfpUrl,
          })

          if (context.client) {
            setClient({
              platformType: context.client.platformType,
              clientFid: context.client.clientFid,
              added: context.client.added,
              safeAreaInsets: context.client.safeAreaInsets,
              notificationDetails: context.client.notificationDetails,
            })
          }
        }

        // Signal that the app is ready
        await sdk.actions.ready()
        setIsReady(true)
      } catch (error) {
        // Not in a mini app context, still set ready for web preview
        console.log("[v0] Not in Farcaster mini app context")
        setIsReady(true)
      }
    }

    initFarcaster()
  }, [])

  const addMiniApp = useCallback(async () => {
    if (!sdkInstance) return
    try {
      await sdkInstance.actions.addMiniApp()
      // Refresh client context after adding
      const context = sdkInstance.context
      if (context?.client) {
        setClient({
          platformType: context.client.platformType,
          clientFid: context.client.clientFid,
          added: context.client.added,
          safeAreaInsets: context.client.safeAreaInsets,
          notificationDetails: context.client.notificationDetails,
        })
      }
    } catch (error) {
      console.error("[v0] Failed to add mini app:", error)
    }
  }, [])

  const viewCast = useCallback(async (hash: string) => {
    if (!sdkInstance) {
      // Fallback for web preview - open in new tab
      window.open(`https://farcaster.xyz/~/conversations/${hash}`, "_blank")
      return
    }
    try {
      await sdkInstance.actions.viewCast({ hash, close: false })
    } catch (error) {
      console.error("[v0] Failed to view cast:", error)
      window.open(`https://farcaster.xyz/~/conversations/${hash}`, "_blank")
    }
  }, [])

  const viewProfile = useCallback(async (fid: number) => {
    if (!sdkInstance) {
      window.open(`https://farcaster.xyz/~/profiles/${fid}`, "_blank")
      return
    }
    try {
      await sdkInstance.actions.viewProfile({ fid })
    } catch (error) {
      console.error("[v0] Failed to view profile:", error)
      window.open(`https://farcaster.xyz/~/profiles/${fid}`, "_blank")
    }
  }, [])

  const composeCast = useCallback(async (text: string, embeds?: string[]) => {
    if (!sdkInstance) {
      // Fallback - copy text to clipboard
      await navigator.clipboard.writeText(text)
      alert("Cast text copied to clipboard!")
      return
    }
    try {
      await sdkInstance.actions.composeCast({ text, embeds })
    } catch (error) {
      console.error("[v0] Failed to compose cast:", error)
    }
  }, [])

  const sendToken = useCallback(async (recipientFid: number, amount: string) => {
    if (!sdkInstance) {
      alert("Tip functionality requires the Farcaster app")
      return
    }
    try {
      // Base USDC token
      const token = "eip155:8453/erc20:0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
      // Convert USDC amount to micro units (6 decimals)
      const microAmount = (Number.parseFloat(amount) * 1_000_000).toString()

      await sdkInstance.actions.sendToken({
        token,
        amount: microAmount,
        recipientFid,
      })
    } catch (error) {
      console.error("[v0] Failed to send token:", error)
    }
  }, [])

  const getMutedFids = useCallback(async (): Promise<number[]> => {
    if (!sdkInstance) return []
    try {
      // @ts-ignore - SDK types may not include this yet
      const result = await sdkInstance.user?.getMutedFids?.()
      return result?.fids || []
    } catch (error) {
      console.error("[v0] Failed to get muted FIDs:", error)
      return []
    }
  }, [])

  return (
    <FarcasterContext.Provider
      value={{
        user,
        client,
        isReady,
        isInMiniApp,
        addMiniApp,
        viewCast,
        viewProfile,
        composeCast,
        sendToken,
        getMutedFids,
      }}
    >
      {children}
    </FarcasterContext.Provider>
  )
}
