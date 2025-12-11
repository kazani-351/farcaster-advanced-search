"use client"

import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/providers"
import { MenuIcon, HelpCircleIcon, SunIcon, MoonIcon } from "@/components/icons"

type SearchHeaderProps = {
  onInfoClick: () => void
  onMenuClick: () => void
}

export function SearchHeader({ onInfoClick, onMenuClick }: SearchHeaderProps) {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="flex items-center justify-between px-4 h-14">
        <Button variant="ghost" size="icon" onClick={onMenuClick} className="text-foreground">
          <MenuIcon className="w-5 h-5" />
          <span className="sr-only">Menu</span>
        </Button>

        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold text-foreground">Advanced Search</h1>
          <span className="px-1.5 py-0.5 text-[10px] font-medium bg-primary/10 text-primary rounded">BETA</span>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onInfoClick} className="text-foreground">
            <HelpCircleIcon className="w-5 h-5" />
            <span className="sr-only">Help</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            className="text-foreground"
          >
            {resolvedTheme === "dark" ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            <span className="sr-only">Toggle theme</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
