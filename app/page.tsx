"use client"

import { useEffect, useState } from "react"
import { useFarcaster } from "@/components/farcaster-provider"
import { SearchHeader } from "@/components/search-header"
import { SearchInput } from "@/components/search-input"
import { FilterPanel } from "@/components/filter-panel"
import { SearchResults } from "@/components/search-results"
import { EmptyState } from "@/components/empty-state"
import { TipButton } from "@/components/tip-button"
import { InfoModal } from "@/components/info-modal"
import { SavedSearchesModal } from "@/components/saved-searches-modal"
import { ShareModal } from "@/components/share-modal"
import type { SearchFilters } from "@/lib/redis"
import type { NeynarCast } from "@/lib/neynar"

const defaultFilters: SearchFilters = {
  searchType: "casts",
  orderBy: "time",
}

export default function Home() {
  const { isReady, user, client } = useFarcaster()
  const [query, setQuery] = useState("")
  const [filters, setFilters] = useState<SearchFilters>(defaultFilters)
  const [showFilters, setShowFilters] = useState(false)
  const [results, setResults] = useState<NeynarCast[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [totalResults, setTotalResults] = useState(0)
  const [cursor, setCursor] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [recentSearches, setRecentSearches] = useState<string[]>([])

  // Modal states
  const [showInfo, setShowInfo] = useState(false)
  const [showSavedSearches, setShowSavedSearches] = useState(false)
  const [showShare, setShowShare] = useState(false)

  // Load recent searches on mount
  useEffect(() => {
    if (user?.fid) {
      loadRecentSearches()
    }
  }, [user?.fid])

  async function loadRecentSearches() {
    try {
      const res = await fetch(`/api/recent-searches?fid=${user?.fid}`)
      if (res.ok) {
        const data = await res.json()
        setRecentSearches(data.searches || [])
      }
    } catch {
      // Ignore errors
    }
  }

  async function handleSearch(searchQuery?: string) {
    const q = searchQuery || query
    if (!q.trim()) return

    setIsLoading(true)
    setError(null)
    setHasSearched(true)

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          filters,
          viewerFid: user?.fid,
        }),
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Search failed")
      }

      const data = await res.json()
      setResults(data.casts || [])
      setTotalResults(data.total || data.casts?.length || 0)
      setCursor(data.cursor || null)

      // Save to recent searches
      if (user?.fid) {
        fetch("/api/recent-searches", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fid: user.fid, query: q }),
        })
        loadRecentSearches()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed")
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }

  async function handleLoadMore() {
    if (!cursor || isLoading) return

    setIsLoading(true)

    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query,
          filters,
          viewerFid: user?.fid,
          cursor,
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setResults((prev) => [...prev, ...(data.casts || [])])
        setCursor(data.cursor || null)
      }
    } catch {
      // Ignore load more errors
    } finally {
      setIsLoading(false)
    }
  }

  function handleRefresh() {
    handleSearch()
  }

  function handleRecentSearchClick(q: string) {
    setQuery(q)
    handleSearch(q)
  }

  // Calculate safe area padding
  const safeAreaStyle = client?.safeAreaInsets
    ? {
        paddingTop: client.safeAreaInsets.top,
        paddingBottom: client.safeAreaInsets.bottom,
        paddingLeft: client.safeAreaInsets.left,
        paddingRight: client.safeAreaInsets.right,
      }
    : {}

  if (!isReady) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background flex flex-col" style={safeAreaStyle}>
      <SearchHeader onInfoClick={() => setShowInfo(true)} onMenuClick={() => setShowSavedSearches(true)} />

      <div className="flex-1 flex flex-col px-4 pb-20">
        <SearchInput
          value={query}
          onChange={setQuery}
          onSearch={() => handleSearch()}
          onFilterToggle={() => setShowFilters(!showFilters)}
          showFilters={showFilters}
        />

        {showFilters && <FilterPanel filters={filters} onChange={setFilters} onClose={() => setShowFilters(false)} />}

        {error && (
          <div className="mt-4 p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        {hasSearched ? (
          <SearchResults
            results={results}
            isLoading={isLoading}
            totalResults={totalResults}
            query={query}
            hasMore={!!cursor}
            onLoadMore={handleLoadMore}
            onRefresh={handleRefresh}
            onShare={() => setShowShare(true)}
          />
        ) : (
          <EmptyState recentSearches={recentSearches} onSearchClick={handleRecentSearchClick} />
        )}
      </div>

      <TipButton />

      <InfoModal open={showInfo} onClose={() => setShowInfo(false)} />
      <SavedSearchesModal
        open={showSavedSearches}
        onClose={() => setShowSavedSearches(false)}
        currentQuery={query}
        currentFilters={filters}
        onRunSearch={(q, f) => {
          setQuery(q)
          setFilters(f)
          handleSearch(q)
          setShowSavedSearches(false)
        }}
      />
      <ShareModal open={showShare} onClose={() => setShowShare(false)} query={query} totalResults={totalResults} />
    </main>
  )
}
