"use client"

import { useState, useEffect } from "react"
import { XIcon, PlayIcon, TrashIcon, BellIcon, PlusIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useFarcaster } from "@/components/farcaster-provider"
import type { SearchFilters, SavedSearch } from "@/lib/redis"

type SavedSearchesModalProps = {
  open: boolean
  onClose: () => void
  currentQuery: string
  currentFilters: SearchFilters
  onRunSearch: (query: string, filters: SearchFilters) => void
}

export function SavedSearchesModal({
  open,
  onClose,
  currentQuery,
  currentFilters,
  onRunSearch,
}: SavedSearchesModalProps) {
  const { user, client, addMiniApp } = useFarcaster()
  const [searches, setSearches] = useState<SavedSearch[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (open && user?.fid) {
      loadSearches()
    }
  }, [open, user?.fid])

  async function loadSearches() {
    if (!user?.fid) return

    setIsLoading(true)
    try {
      const res = await fetch(`/api/saved-searches?fid=${user.fid}`)
      if (res.ok) {
        const data = await res.json()
        setSearches(data.searches || [])
      }
    } catch {
      // Ignore errors
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSaveSearch() {
    if (!user?.fid || !currentQuery.trim()) return

    if (!client?.added) {
      await addMiniApp()
      return
    }

    setIsSaving(true)
    try {
      const res = await fetch("/api/saved-searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fid: user.fid,
          query: currentQuery,
          filters: currentFilters,
        }),
      })

      if (res.ok) {
        await loadSearches()
      }
    } catch {
      // Ignore errors
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteSearch(id: string) {
    if (!user?.fid) return

    try {
      await fetch(`/api/saved-searches?id=${id}&fid=${user.fid}`, {
        method: "DELETE",
      })
      await loadSearches()
    } catch {
      // Ignore errors
    }
  }

  function handleRunSearch(search: SavedSearch) {
    onRunSearch(search.query, search.filters)
  }

  function formatTime(timestamp: number): string {
    const date = new Date(timestamp)
    return date.toLocaleDateString()
  }

  if (!open) return null

  const canSave = currentQuery.trim() && searches.length < 5

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md max-h-[85vh] bg-card rounded-t-2xl sm:rounded-2xl border border-border shadow-xl overflow-hidden animate-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card z-10">
          <div>
            <h2 className="font-semibold text-foreground">Saved Searches</h2>
            <p className="text-xs text-muted-foreground">{searches.length}/5 saved</p>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XIcon className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[calc(85vh-60px)]">
          {!user?.fid ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Open in Farcaster to save searches</p>
            </div>
          ) : (
            <>
              {currentQuery.trim() && (
                <div className="mb-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-muted-foreground mb-1">Current search:</p>
                      <code className="text-sm text-primary break-all">{currentQuery}</code>
                    </div>
                    <Button size="sm" onClick={handleSaveSearch} disabled={!canSave || isSaving}>
                      <PlusIcon className="w-4 h-4 mr-1" />
                      Save
                    </Button>
                  </div>
                  {!client?.added && (
                    <p className="text-xs text-muted-foreground mt-2">Add this mini-app to enable notifications</p>
                  )}
                </div>
              )}

              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
                  ))}
                </div>
              ) : searches.length === 0 ? (
                <div className="text-center py-8">
                  <BellIcon className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
                  <p className="text-muted-foreground mb-2">No saved searches yet</p>
                  <p className="text-sm text-muted-foreground">Save a search to get notified when new casts match</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {searches.map((search) => (
                    <div key={search.id} className="p-3 rounded-lg bg-card border border-border">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <code className="text-sm text-primary break-all flex-1">{search.query}</code>
                      </div>

                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">Last checked: {formatTime(search.lastChecked)}</p>

                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleRunSearch(search)}
                          >
                            <PlayIcon className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDeleteSearch(search.id)}
                          >
                            <TrashIcon className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
