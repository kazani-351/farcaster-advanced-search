import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { Providers } from "@/components/providers"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: "Advanced Search",
  description: "Farcaster Advanced Search",
  generator: "v0.app",
  other: {
    "fc:miniapp": JSON.stringify({
      version: "1",
      imageUrl: "https://farcaster-advanced-search.vercel.app/og-image.png",
      button: {
        title: "Search",
        action: {
          type: "launch_frame",
          name: "Advanced Search",
          url: "https://farcaster-advanced-search.vercel.app",
          splashImageUrl: "https://farcaster-advanced-search.vercel.app/splash.png",
          splashBackgroundColor: "#8A63D2",
        },
      },
    }),
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a2e" },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  )
}
