"use client"

import type React from "react"
import { HeartIcon, RepeatIcon, MessageIcon, ExternalLinkIcon } from "@/components/icons"
import { useFarcaster } from "@/components/farcaster-provider"
import type { NeynarCast } from "@/lib/neynar"

type CastCardProps = {
  cast: NeynarCast
  query?: string
}

export function CastCard({ cast, query }: CastCardProps) {
  const { viewCast, viewProfile } = useFarcaster()

  function highlightText(text: string): React.ReactNode {
    if (!query) return text

    const keywords = query
      .replace(/from:\S+/gi, "")
      .replace(/to:\S+/gi, "")
      .replace(/channel:\S+/gi, "")
      .replace(/min:\w+:\d+/gi, "")
      .replace(/has:\w+/gi, "")
      .replace(/-\S+/g, "")
      .replace(/"([^"]+)"/g, "$1")
      .trim()
      .split(/\s+/)
      .filter((k) => k.length > 0)

    if (keywords.length === 0) return text

    const regex = new RegExp(`(${keywords.join("|")})`, "gi")
    const parts = text.split(regex)

    return parts.map((part, i) => {
      if (keywords.some((k) => k.toLowerCase() === part.toLowerCase())) {
        return (
          <mark key={i} className="bg-primary/20 text-foreground rounded px-0.5">
            {part}
          </mark>
        )
      }
      return part
    })
  }

  function formatTime(timestamp: string): string {
    const date = new Date(timestamp)
    const now = new Date()
    const diff = now.getTime() - date.getTime()

    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    if (minutes < 60) return `${minutes}m`
    if (hours < 24) return `${hours}h`
    if (days < 7) return `${days}d`
    return date.toLocaleDateString()
  }

  function formatNumber(num: number): string {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`
    return num.toString()
  }

  function handleCastClick() {
    viewCast(cast.hash)
  }

  function handleProfileClick(e: React.MouseEvent) {
    e.stopPropagation()
    viewProfile(cast.author.fid)
  }

  return (
    <article
      onClick={handleCastClick}
      className="p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-3 mb-3">
        <button onClick={handleProfileClick} className="shrink-0">
          <img
            src={cast.author.pfp_url || "/placeholder.svg?height=40&width=40&query=avatar"}
            alt={cast.author.display_name || cast.author.username}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-background hover:ring-primary/50 transition-all"
          />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <button onClick={handleProfileClick} className="font-semibold text-foreground hover:text-primary truncate">
              {cast.author.display_name || cast.author.username}
            </button>
            <span className="text-muted-foreground text-sm">·</span>
            <span className="text-muted-foreground text-sm">{formatTime(cast.timestamp)}</span>
          </div>
          <p className="text-sm text-muted-foreground truncate">@{cast.author.username}</p>
        </div>
        {cast.channel && (
          <span className="shrink-0 px-2 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
            /{cast.channel.id}
          </span>
        )}
      </div>

      <p className="text-foreground whitespace-pre-wrap break-words leading-relaxed">{highlightText(cast.text)}</p>

      {cast.embeds && cast.embeds.length > 0 && (
        <div className="mt-3 flex gap-2 overflow-hidden">
          {cast.embeds.slice(0, 2).map(
            (embed, i) =>
              embed.url && (
                <div
                  key={i}
                  className="flex-1 rounded-lg bg-secondary/50 border border-border p-2 text-xs text-muted-foreground truncate"
                >
                  <ExternalLinkIcon className="w-3 h-3 inline-block mr-1" />
                  {(() => {
                    try {
                      return new URL(embed.url).hostname
                    } catch {
                      return embed.url
                    }
                  })()}
                </div>
              ),
          )}
        </div>
      )}

      <div className="mt-4 flex items-center gap-6 text-sm text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <HeartIcon className="w-4 h-4" />
          {formatNumber(cast.reactions.likes_count)}
        </span>
        <span className="flex items-center gap-1.5">
          <RepeatIcon className="w-4 h-4" />
          {formatNumber(cast.reactions.recasts_count)}
        </span>
        <span className="flex items-center gap-1.5">
          <MessageIcon className="w-4 h-4" />
          {formatNumber(cast.replies.count)}
        </span>
        {cast.author.score !== undefined && (
          <span className="ml-auto text-xs">Neynar: {cast.author.score.toFixed(2)}</span>
        )}
      </div>
    </article>
  )
}
