"use client"

import { useState, useEffect } from "react"
import { XIcon, CoffeeIcon, CheckIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useFarcaster } from "@/components/farcaster-provider"

type TipModalProps = {
  open: boolean
  onClose: () => void
}

type Supporter = {
  username: string | null
  amount: number
  timestamp: number
}

const TIP_AMOUNTS = [1, 5, 10]

export function TipModal({ open, onClose }: TipModalProps) {
  const { sendToken } = useFarcaster()
  const [selectedAmount, setSelectedAmount] = useState<number | null>(1)
  const [customAmount, setCustomAmount] = useState("")
  const [step, setStep] = useState<"select" | "confirm" | "username">("select")
  const [username, setUsername] = useState("")
  const [supporters, setSupporters] = useState<Supporter[]>([])

  useEffect(() => {
    if (open) {
      loadSupporters()
    }
  }, [open])

  async function loadSupporters() {
    try {
      const res = await fetch("/api/supporters")
      if (res.ok) {
        const data = await res.json()
        setSupporters(data.supporters || [])
      }
    } catch {
      // Ignore errors
    }
  }

  function getAmount(): number {
    if (customAmount) return Number.parseFloat(customAmount) || 0
    return selectedAmount || 0
  }

  async function handleTip() {
    const amount = getAmount()
    if (amount <= 0) return

    await sendToken(4926, amount.toString())
    setStep("username")
  }

  async function handleAddUsername(addName: boolean) {
    if (addName && username.trim()) {
      await fetch("/api/supporters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          amount: getAmount(),
        }),
      })
    } else if (!addName) {
      await fetch("/api/supporters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: null,
          amount: getAmount(),
        }),
      })
    }

    setStep("select")
    setSelectedAmount(1)
    setCustomAmount("")
    setUsername("")
    onClose()
    loadSupporters()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-card rounded-t-2xl sm:rounded-2xl border border-border shadow-xl animate-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <CoffeeIcon className="w-5 h-5 text-primary" />
            <h2 className="font-semibold text-foreground">Buy me a chai</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XIcon className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4">
          {step === "select" && (
            <>
              <div className="space-y-4">
                <div className="flex gap-2">
                  {TIP_AMOUNTS.map((amount) => (
                    <Button
                      key={amount}
                      variant={selectedAmount === amount && !customAmount ? "default" : "outline"}
                      className="flex-1"
                      onClick={() => {
                        setSelectedAmount(amount)
                        setCustomAmount("")
                      }}
                    >
                      ${amount}
                    </Button>
                  ))}
                </div>

                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input
                    type="number"
                    placeholder="Custom amount"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value)
                      setSelectedAmount(null)
                    }}
                    className="pl-7"
                    min="0"
                    step="0.01"
                  />
                </div>

                <p className="text-xs text-center text-muted-foreground">USDC on Base network</p>

                <Button className="w-full" onClick={handleTip} disabled={getAmount() <= 0}>
                  Send ${getAmount()} USDC
                </Button>
              </div>

              {supporters.length > 0 && (
                <div className="mt-6 pt-4 border-t border-border">
                  <h3 className="text-sm font-medium text-muted-foreground mb-3">Recent Supporters</h3>
                  <div className="space-y-2">
                    {supporters.slice(0, 5).map((supporter, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <span className="text-foreground">
                          {supporter.username ? `@${supporter.username}` : "Anonymous"}
                        </span>
                        <span className="text-muted-foreground">${supporter.amount} USDC</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {step === "username" && (
            <div className="space-y-4">
              <div className="text-center py-4">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckIcon className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-lg font-medium text-foreground mb-2">Thank you for your support!</h3>
                <p className="text-muted-foreground">Add your username to the supporters list?</p>
              </div>

              <Input
                placeholder="Your Farcaster username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 bg-transparent" onClick={() => handleAddUsername(false)}>
                  Stay Anonymous
                </Button>
                <Button className="flex-1" onClick={() => handleAddUsername(true)} disabled={!username.trim()}>
                  Add Name
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
