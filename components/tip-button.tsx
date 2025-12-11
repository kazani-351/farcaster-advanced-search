"use client"

import { useState } from "react"
import { CoffeeIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { TipModal } from "@/components/tip-modal"

export function TipButton() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg bg-primary hover:bg-primary/90 z-40"
        size="icon"
      >
        <CoffeeIcon className="w-6 h-6" />
        <span className="sr-only">Support with a tip</span>
      </Button>

      <TipModal open={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}
