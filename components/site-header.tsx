"use client"

import { FileStack } from "lucide-react"
import { CONVERTERS, type ConverterId } from "@/lib/converters"
import { cn } from "@/lib/utils"

interface SiteHeaderProps {
  active: ConverterId
  onSelect: (id: ConverterId) => void
}

export function SiteHeader({ active, onSelect }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <FileStack className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold tracking-tight text-foreground">
            FileFlow
          </span>
        </div>

        <nav aria-label="Converter tools">
          <ul className="-mx-1 flex items-center gap-1 overflow-x-auto pb-1">
            {CONVERTERS.map((c) => {
              const isActive = c.id === active
              return (
                <li key={c.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelect(c.id)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                    )}
                  >
                    <c.icon className="h-4 w-4" aria-hidden="true" />
                    {c.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
