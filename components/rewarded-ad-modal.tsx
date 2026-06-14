"use client"

import { useEffect, useRef, useState } from "react"
import { Gift, Megaphone, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RewardedAdModalProps {
  open: boolean
  /** Total ad duration in seconds. */
  duration?: number
  /** Called when the user watches the full ad and claims the reward. */
  onReward: () => void
  /** Called when the user closes/skips before completion. */
  onClose: () => void
}

/**
 * Simulated rewarded ad. Shows a countdown; once it finishes the user can
 * claim their reward (which unlocks the file conversion + download).
 * Swap the placeholder body for a real rewarded ad unit when available.
 */
export function RewardedAdModal({
  open,
  duration = 5,
  onReward,
  onClose,
}: RewardedAdModalProps) {
  const [remaining, setRemaining] = useState(duration)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (!open) return
    setRemaining(duration)
    timerRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [open, duration])

  if (!open) return null

  const finished = remaining === 0
  const progress = ((duration - remaining) / duration) * 100

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rewarded advertisement"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
            Sponsored
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label="Close ad"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 px-6 py-8 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Gift className="h-7 w-7" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {finished ? "Reward unlocked!" : "Watch this short ad"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {finished
                ? "Thanks for watching. Claim your reward to convert and download your file."
                : "Your conversion will start automatically once the ad finishes."}
            </p>
          </div>

          {!finished && (
            <div className="w-full">
              <div className="mb-2 flex items-center justify-center gap-2 rounded-lg bg-muted/50 px-4 py-6">
                <Megaphone className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                <span className="text-sm font-medium text-muted-foreground">
                  Ad playing…
                </span>
              </div>
              <div
                className="h-2 w-full overflow-hidden rounded-full bg-secondary"
                role="progressbar"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-1000 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Reward available in {remaining}s
              </p>
            </div>
          )}

          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={!finished}
            onClick={onReward}
          >
            <Gift className="h-4 w-4" aria-hidden="true" />
            {finished ? "Claim reward & convert" : `Please wait… ${remaining}s`}
          </Button>
        </div>
      </div>
    </div>
  )
}
