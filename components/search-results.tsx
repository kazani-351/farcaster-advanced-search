"use client"

import { RefreshIcon, ShareIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { CastCard } from "@/components/cast-card"
import { CastSkeleton } from "@/components/cast-skeleton"
import type { NeynarCast } from "@/lib/neynar"

type SearchResultsProps = {
  results: NeynarCast[]
  isLoading: boolean
  totalResults: number
  query: string
  hasMore: boolean
  onLoadMore: () => void
  onRefresh: () => void
  onShare: () => void
}

export function SearchResults({
  results,
  isLoading,
  totalResults,
  query,
  hasMore,
  onLoadMore,
  onRefresh,
  onShare,
}: SearchResultsProps) {
  if (isLoading && results.length === 0) {
    return (
      <div className="mt-6 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <CastSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (results.length === 0) {
    return (
      <div className="mt-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
          <span className="text-2xl">🔍</span>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">No results found</h3>
        <p className="text-muted-foreground mb-4">Try adjusting your search or filters</p>
        <Button variant="outline" onClick={onRefresh}>
          <RefreshIcon className="w-4 h-4 mr-2" />
          Try Again
        </Button>
      </div>
    )
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          Found <span className="font-medium text-foreground">{totalResults}</span> casts
        </p>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onRefresh}>
            <RefreshIcon className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onShare}>
            <ShareIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-3">
        {results.map((cast) => (
          <CastCard key={cast.hash} cast={cast} query={query} />
        ))}

        {isLoading && (
          <>
            <CastSkeleton />
            <CastSkeleton />
          </>
        )}
      </div>

      {hasMore && !isLoading && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={onLoadMore}>
            Load More
          </Button>
        </div>
      )}
    </div>
  )
}
