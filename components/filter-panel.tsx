"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { ChannelAutocomplete } from "@/components/channel-autocomplete"
import { XIcon, ChevronDownIcon } from "@/components/icons"
import type { SearchFilters } from "@/lib/redis"

type FilterPanelProps = {
  filters: SearchFilters
  onChange: (filters: SearchFilters) => void
  onClose: () => void
}

export function FilterPanel({ filters, onChange, onClose }: FilterPanelProps) {
  const [expandedSections, setExpandedSections] = useState<string[]>(["basic"])

  function toggleSection(section: string) {
    setExpandedSections((prev) => (prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]))
  }

  function updateFilter<K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) {
    onChange({ ...filters, [key]: value })
  }

  function resetFilters() {
    onChange({
      searchType: "casts",
      orderBy: "time",
      scope: "global",
    })
  }

  const Section = ({
    id,
    title,
    children,
  }: {
    id: string
    title: string
    children: React.ReactNode
  }) => (
    <div className="border-b border-border pb-4">
      <button
        onClick={() => toggleSection(id)}
        className="flex w-full items-center justify-between py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
      >
        {title}
        <ChevronDownIcon
          className={`w-4 h-4 transition-transform ${expandedSections.includes(id) ? "rotate-180" : ""}`}
        />
      </button>
      {expandedSections.includes(id) && (
        <div className="pt-2 space-y-3 animate-in slide-in-from-top-1 duration-150">{children}</div>
      )}
    </div>
  )

  return (
    <div className="mt-4 p-4 rounded-xl bg-card border border-border space-y-4 animate-in slide-in-from-top-2 duration-200 max-h-[60vh] overflow-y-auto">
      <div className="flex items-center justify-between sticky top-0 bg-card pb-2 border-b border-border">
        <h3 className="font-semibold text-foreground">Filters</h3>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={resetFilters} className="text-xs">
            Reset
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8">
            <XIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Section id="basic" title="Basic">
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Search Type</Label>
          <Select
            value={filters.searchType || "casts"}
            onValueChange={(v) => updateFilter("searchType", v as SearchFilters["searchType"])}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="casts">Casts</SelectItem>
              <SelectItem value="users">Users</SelectItem>
              <SelectItem value="channels">Channels</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Order By</Label>
          <Select
            value={filters.orderBy || "time"}
            onValueChange={(v) => updateFilter("orderBy", v as SearchFilters["orderBy"])}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="time">Time</SelectItem>
              <SelectItem value="likes">Likes</SelectItem>
              <SelectItem value="recasts">Recasts</SelectItem>
              <SelectItem value="replies">Replies</SelectItem>
              <SelectItem value="neynarScore">Neynar Score</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Channel</Label>
          <ChannelAutocomplete
            value={filters.channel || ""}
            onChange={(v) => updateFilter("channel", v || undefined)}
          />
        </div>
      </Section>

      <Section id="time" title="Time & Scope">
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Time Posted</Label>
          <Select
            value={filters.timePosted || "anytime"}
            onValueChange={(v) =>
              updateFilter("timePosted", v === "anytime" ? undefined : (v as SearchFilters["timePosted"]))
            }
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="anytime">Anytime</SelectItem>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Scope</Label>
          <Select
            value={filters.scope || "global"}
            onValueChange={(v) => updateFilter("scope", v as SearchFilters["scope"])}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="global">Global</SelectItem>
              <SelectItem value="following">My Follows</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Section>

      <Section id="users" title="Users">
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Posted By</Label>
          <Input
            placeholder="username"
            value={filters.postedBy || ""}
            onChange={(e) => updateFilter("postedBy", e.target.value || undefined)}
            className="h-9"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Replying To</Label>
          <Input
            placeholder="username"
            value={filters.replyingTo || ""}
            onChange={(e) => updateFilter("replyingTo", e.target.value || undefined)}
            className="h-9"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Mentioning</Label>
          <Input
            placeholder="username"
            value={filters.mentioning || ""}
            onChange={(e) => updateFilter("mentioning", e.target.value || undefined)}
            className="h-9"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Exclude Users (comma separated)</Label>
          <Input
            placeholder="user1, user2"
            value={filters.excludeUsers?.join(", ") || ""}
            onChange={(e) =>
              updateFilter("excludeUsers", e.target.value ? e.target.value.split(",").map((s) => s.trim()) : undefined)
            }
            className="h-9"
          />
        </div>
      </Section>

      <Section id="engagement" title="Engagement">
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs text-muted-foreground">Min Likes</Label>
              <span className="text-xs text-muted-foreground">{filters.minLikes || 0}</span>
            </div>
            <Slider
              value={[filters.minLikes || 0]}
              onValueChange={([v]) => updateFilter("minLikes", v || undefined)}
              max={1000}
              step={10}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs text-muted-foreground">Min Recasts</Label>
              <span className="text-xs text-muted-foreground">{filters.minRecasts || 0}</span>
            </div>
            <Slider
              value={[filters.minRecasts || 0]}
              onValueChange={([v]) => updateFilter("minRecasts", v || undefined)}
              max={500}
              step={5}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs text-muted-foreground">Min Replies</Label>
              <span className="text-xs text-muted-foreground">{filters.minReplies || 0}</span>
            </div>
            <Slider
              value={[filters.minReplies || 0]}
              onValueChange={([v]) => updateFilter("minReplies", v || undefined)}
              max={500}
              step={5}
            />
          </div>
        </div>
      </Section>

      <Section id="author" title="Author Quality">
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs text-muted-foreground">Min Neynar Score</Label>
              <span className="text-xs text-muted-foreground">{(filters.minNeynarScore || 0).toFixed(2)}</span>
            </div>
            <Slider
              value={[filters.minNeynarScore ? filters.minNeynarScore * 100 : 0]}
              onValueChange={([v]) => updateFilter("minNeynarScore", v ? v / 100 : undefined)}
              max={100}
              step={1}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label className="text-xs text-muted-foreground">Min Followers</Label>
              <span className="text-xs text-muted-foreground">{filters.minFollowers || 0}</span>
            </div>
            <Slider
              value={[filters.minFollowers || 0]}
              onValueChange={([v]) => updateFilter("minFollowers", v || undefined)}
              max={100000}
              step={100}
            />
          </div>
        </div>
      </Section>

      <Section id="content" title="Content">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Root Casts Only</Label>
            <Switch
              checked={filters.rootCastsOnly || false}
              onCheckedChange={(v) => updateFilter("rootCastsOnly", v || undefined)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Has Media</Label>
            <Switch
              checked={filters.hasMedia || false}
              onCheckedChange={(v) => updateFilter("hasMedia", v || undefined)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Has Frame</Label>
            <Switch
              checked={filters.hasFrame || false}
              onCheckedChange={(v) => updateFilter("hasFrame", v || undefined)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Has Poll</Label>
            <Switch
              checked={filters.hasPoll || false}
              onCheckedChange={(v) => updateFilter("hasPoll", v || undefined)}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-sm">Has Mint</Label>
            <Switch
              checked={filters.hasMint || false}
              onCheckedChange={(v) => updateFilter("hasMint", v || undefined)}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">Cast Length</Label>
            <Select
              value={filters.castLength || "any"}
              onValueChange={(v) =>
                updateFilter("castLength", v === "any" ? undefined : (v as SearchFilters["castLength"]))
              }
            >
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any</SelectItem>
                <SelectItem value="short">{"Short (<100 chars)"}</SelectItem>
                <SelectItem value="medium">Medium (100-500 chars)</SelectItem>
                <SelectItem value="long">{"Long (>500 chars)"}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Section>

      <div className="border-b border-border pb-4">
        <div className="flex items-center justify-between py-2">
          <Label className="text-sm font-medium">Exclude Muted Users</Label>
          <Switch checked={filters.excludeUsers !== undefined} onCheckedChange={() => {}} />
        </div>
      </div>
    </div>
  )
}
