"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SearchIcon, SlidersIcon, XIcon } from "@/components/icons"

type SearchInputProps = {
  value: string
  onChange: (value: string) => void
  onSearch: () => void
  onFilterToggle: () => void
  showFilters: boolean
}

export function SearchInput({ value, onChange, onSearch, onFilterToggle, showFilters }: SearchInputProps) {
  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") {
      onSearch()
    }
  }

  return (
    <div className="flex items-center gap-2 mt-4">
      <div className="relative flex-1">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search or use dork syntax..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="pl-10 pr-10 h-11 bg-secondary/50 border-border focus:border-primary focus:ring-primary"
        />
        {value && (
          <button
            onClick={() => onChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <XIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      <Button
        variant={showFilters ? "default" : "outline"}
        size="icon"
        onClick={onFilterToggle}
        className="h-11 w-11 shrink-0"
      >
        <SlidersIcon className="w-4 h-4" />
        <span className="sr-only">Filters</span>
      </Button>

      <Button onClick={onSearch} disabled={!value.trim()} className="h-11 px-6 bg-primary hover:bg-primary/90">
        Search
      </Button>
    </div>
  )
}
