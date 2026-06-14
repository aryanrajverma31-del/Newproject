import { Megaphone } from "lucide-react"

interface AdBannerProps {
  label?: string
  className?: string
}

/**
 * Placeholder banner ad slot.
 * Replace the inner content with a real ad network snippet
 * (e.g. Google AdSense <ins className="adsbygoogle" ... />) when available.
 */
export function AdBanner({ label = "Advertisement", className = "" }: AdBannerProps) {
  return (
    <div className={`mx-auto w-full max-w-5xl px-4 ${className}`}>
      <aside
        aria-label="Advertisement"
        className="flex min-h-[90px] w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-4 text-center"
      >
        <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
          {label}
        </span>
        <p className="text-sm text-muted-foreground">
          Your ad could be here — 728&times;90 banner slot
        </p>
      </aside>
    </div>
  )
}
