"use client"

import { useState } from "react"
import { XIcon, CopyIcon, CheckIcon, SendIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useFarcaster } from "@/components/farcaster-provider"

type ShareModalProps = {
  open: boolean
  onClose: () => void
  query: string
  totalResults: number
}

export function ShareModal({ open, onClose, query, totalResults }: ShareModalProps) {
  const { composeCast } = useFarcaster()
  const [copied, setCopied] = useState(false)

  if (!open) return null

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}?q=${encodeURIComponent(query)}` : ""

  const keywords = query
    .replace(/from:\S+/gi, "")
    .replace(/to:\S+/gi, "")
    .replace(/channel:\S+/gi, "")
    .replace(/min:\w+:\d+/gi, "")
    .replace(/has:\w+/gi, "")
    .replace(/-\S+/g, "")
    .trim()

  const castText = `Found ${totalResults} casts${keywords ? ` matching "${keywords}"` : ""}

Search it yourself:
${shareUrl}

via Advanced Search`

  function renderPreview() {
    if (!keywords) return castText
    const parts = castText.split(new RegExp(`("${keywords}")`, "gi"))
    return parts.map((part, i) => {
      if (part.toLowerCase() === `"${keywords.toLowerCase()}"`) {
        return (
          <strong key={i} className="text-foreground">
            {part}
          </strong>
        )
      }
      return part
    })
  }

  async function handleCopyLink() {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleCast() {
    composeCast(castText)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-card rounded-t-2xl sm:rounded-2xl border border-border shadow-xl animate-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="font-semibold text-foreground">Share Search</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XIcon className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Preview:</p>
            <div className="p-3 bg-secondary/50 rounded-lg text-sm text-muted-foreground whitespace-pre-wrap">
              {renderPreview()}
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 bg-transparent" onClick={handleCopyLink}>
              {copied ? (
                <>
                  <CheckIcon className="w-4 h-4 mr-2" />
                  Copied!
                </>
              ) : (
                <>
                  <CopyIcon className="w-4 h-4 mr-2" />
                  Copy Link
                </>
              )}
            </Button>
            <Button className="flex-1" onClick={handleCast}>
              <SendIcon className="w-4 h-4 mr-2" />
              Cast
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
