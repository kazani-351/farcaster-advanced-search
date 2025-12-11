"use client"

import { SearchIcon, ClockIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"

type EmptyStateProps = {
  recentSearches: string[]
  onSearchClick: (query: string) => void
}

const EXAMPLE_SEARCHES = [
  { query: "from:dwr.eth", label: "Casts by @dwr.eth" },
  { query: "channel:base min:likes:100", label: "Popular in /base" },
  { query: '"farcaster" has:frame', label: "Frames about Farcaster" },
  { query: "from:vitalik.eth -gm", label: "Vitalik (no gm)" },
]

const SYNTAX_TIPS = [
  { syntax: "from:username", desc: "Casts by user" },
  { syntax: "to:username", desc: "Replies to user" },
  { syntax: "channel:name", desc: "In channel" },
  { syntax: '"exact phrase"', desc: "Exact match" },
  { syntax: "-word", desc: "Exclude word" },
  { syntax: "has:media", desc: "With images/videos" },
  { syntax: "has:frame", desc: "With frames" },
  { syntax: "min:likes:50", desc: "Min 50 likes" },
]

export function EmptyState({ recentSearches, onSearchClick }: EmptyStateProps) {
  return (
    <div className="mt-8 space-y-8">
      {recentSearches.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <ClockIcon className="w-4 h-4 text-muted-foreground" />
            <h2 className="text-sm font-medium text-muted-foreground">Recent Searches</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((query, i) => (
              <Button key={i} variant="secondary" size="sm" onClick={() => onSearchClick(query)} className="text-sm">
                {query}
              </Button>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center gap-2 mb-3">
          <SearchIcon className="w-4 h-4 text-muted-foreground" />
          <h2 className="text-sm font-medium text-muted-foreground">
            {recentSearches.length > 0 ? "Try These Searches" : "Quick Tips"}
          </h2>
        </div>

        {recentSearches.length === 0 && (
          <div className="mb-6 p-4 rounded-xl bg-primary/5 border border-primary/10">
            <h3 className="font-medium text-foreground mb-3">Dork Syntax</h3>
            <div className="grid grid-cols-2 gap-2">
              {SYNTAX_TIPS.map((tip) => (
                <div key={tip.syntax} className="flex items-start gap-2">
                  <code className="text-xs px-1.5 py-0.5 bg-secondary rounded text-primary shrink-0">{tip.syntax}</code>
                  <span className="text-xs text-muted-foreground">{tip.desc}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid gap-2">
          {EXAMPLE_SEARCHES.map((example) => (
            <button
              key={example.query}
              onClick={() => onSearchClick(example.query)}
              className="flex items-center justify-between p-3 rounded-lg bg-card border border-border hover:border-primary/30 transition-colors text-left"
            >
              <code className="text-sm text-primary">{example.query}</code>
              <span className="text-sm text-muted-foreground">{example.label}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
