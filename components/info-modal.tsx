"use client"

import { XIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useFarcaster } from "@/components/farcaster-provider"

type InfoModalProps = {
  open: boolean
  onClose: () => void
}

export function InfoModal({ open, onClose }: InfoModalProps) {
  const { viewProfile } = useFarcaster()

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md max-h-[85vh] bg-card rounded-t-2xl sm:rounded-2xl border border-border shadow-xl overflow-hidden animate-in slide-in-from-bottom-4 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-border sticky top-0 bg-card z-10">
          <h2 className="font-semibold text-foreground">How to Use</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <XIcon className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-4 overflow-y-auto max-h-[calc(85vh-60px)] space-y-6">
          <section>
            <h3 className="font-medium text-foreground mb-2">Basic Search</h3>
            <p className="text-sm text-muted-foreground">Just type what you are looking for. Simple as that.</p>
          </section>

          <section>
            <h3 className="font-medium text-foreground mb-2">Dork Syntax (Power User Mode)</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Want more control? Use these shortcuts directly in the search bar:
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between p-2 bg-secondary/50 rounded">
                <code className="text-primary">from:dwr.eth</code>
                <span className="text-muted-foreground">Casts by this user</span>
              </div>
              <div className="flex justify-between p-2 bg-secondary/50 rounded">
                <code className="text-primary">to:jessepollak</code>
                <span className="text-muted-foreground">Replies to this user</span>
              </div>
              <div className="flex justify-between p-2 bg-secondary/50 rounded">
                <code className="text-primary">channel:base</code>
                <span className="text-muted-foreground">Casts in /base</span>
              </div>
              <div className="flex justify-between p-2 bg-secondary/50 rounded">
                <code className="text-primary">{'"exact phrase"'}</code>
                <span className="text-muted-foreground">Match exactly</span>
              </div>
              <div className="flex justify-between p-2 bg-secondary/50 rounded">
                <code className="text-primary">-spam</code>
                <span className="text-muted-foreground">Exclude word</span>
              </div>
              <div className="flex justify-between p-2 bg-secondary/50 rounded">
                <code className="text-primary">has:media</code>
                <span className="text-muted-foreground">With images/videos</span>
              </div>
              <div className="flex justify-between p-2 bg-secondary/50 rounded">
                <code className="text-primary">has:frame</code>
                <span className="text-muted-foreground">With frames</span>
              </div>
              <div className="flex justify-between p-2 bg-secondary/50 rounded">
                <code className="text-primary">min:likes:50</code>
                <span className="text-muted-foreground">At least 50 likes</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="font-medium text-foreground mb-2">Combine Them</h3>
            <div className="p-3 bg-primary/5 border border-primary/10 rounded-lg">
              <code className="text-sm text-primary break-all">
                from:vitalik channel:ethereum min:likes:100 -airdrop
              </code>
              <p className="text-xs text-muted-foreground mt-2">
                This finds casts by Vitalik in /ethereum with 100+ likes, excluding anything about airdrops.
              </p>
            </div>
          </section>

          <section>
            <h3 className="font-medium text-foreground mb-2">Filters Panel</h3>
            <p className="text-sm text-muted-foreground">
              Not into typing? Tap the filter icon and use sliders and toggles instead. Same power, just clickable.
            </p>
          </section>

          <section>
            <h3 className="font-medium text-foreground mb-2">Save and Get Alerts</h3>
            <p className="text-sm text-muted-foreground">
              Found a search you love? Open the menu and save it. We will notify you when new casts match. Add the
              mini-app first to enable notifications.
            </p>
          </section>

          <section>
            <h3 className="font-medium text-foreground mb-2">Paste a Link</h3>
            <p className="text-sm text-muted-foreground">
              Have a farcaster.xyz link or cast hash? Paste it directly - we will fetch that exact cast.
            </p>
          </section>

          <section className="p-3 bg-secondary/50 rounded-lg">
            <h3 className="font-medium text-foreground mb-2">Tips</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>- Filters and dork syntax work together</li>
              <li>- Your last 10 searches are saved automatically</li>
              <li>- Tap any cast to view it in Farcaster</li>
            </ul>
          </section>

          <section className="text-center pt-4 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Built by{" "}
              <button onClick={() => viewProfile(4926)} className="text-primary hover:underline">
                @kazani
              </button>
            </p>
            <p className="text-xs text-muted-foreground mt-1">DM or cast for feedback and bugs</p>
          </section>
        </div>
      </div>
    </div>
  )
}
