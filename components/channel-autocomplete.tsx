"use client"

import { useState, useEffect, useRef } from "react"
import { SearchIcon, XIcon, UsersIcon } from "@/components/icons"
import { Input } from "@/components/ui/input"

type Channel = {
  id: string
  name: string
  image_url?: string
  follower_count: number
}

type ChannelAutocompleteProps = {
  value: string
  onChange: (value: string) => void
}

export function ChannelAutocomplete({ value, onChange }: ChannelAutocompleteProps) {
  const [inputValue, setInputValue] = useState(value)
  const [channels, setChannels] = useState<Channel[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setInputValue(value)
  }, [value])

  useEffect(() => {
    async function searchChannels() {
      if (!inputValue.trim() || inputValue === value) {
        setChannels([])
        return
      }

      setIsLoading(true)
      try {
        const res = await fetch(`/api/channels?q=${encodeURIComponent(inputValue)}`)
        if (res.ok) {
          const data = await res.json()
          setChannels(data.channels || [])
          setIsOpen(true)
        }
      } catch {
        // Ignore errors
      } finally {
        setIsLoading(false)
      }
    }

    const timer = setTimeout(searchChannels, 300)
    return () => clearTimeout(timer)
  }, [inputValue, value])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  function handleSelect(channel: Channel) {
    setInputValue(channel.id)
    onChange(channel.id)
    setIsOpen(false)
    setChannels([])
  }

  function handleClear() {
    setInputValue("")
    onChange("")
    setChannels([])
  }

  function formatFollowers(count: number): string {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}k`
    return count.toString()
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onFocus={() => channels.length > 0 && setIsOpen(true)}
          placeholder="Search channels..."
          className="pl-10 pr-10 h-9"
        />
        {inputValue && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <XIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && channels.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-lg shadow-lg overflow-hidden">
          {channels.map((channel) => (
            <button
              key={channel.id}
              onClick={() => handleSelect(channel)}
              className="w-full flex items-center gap-3 p-3 hover:bg-accent text-left"
            >
              {channel.image_url ? (
                <img
                  src={channel.image_url || "/placeholder.svg"}
                  alt={channel.name}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-medium text-sm">{channel.name.charAt(0).toUpperCase()}</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-foreground truncate">/{channel.id}</p>
                <p className="text-sm text-muted-foreground truncate">{channel.name}</p>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <UsersIcon className="w-3 h-3" />
                <span className="text-xs">{formatFollowers(channel.follower_count)}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {isLoading && (
        <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-lg p-3 text-center text-muted-foreground text-sm">
          Searching...
        </div>
      )}
    </div>
  )
}
