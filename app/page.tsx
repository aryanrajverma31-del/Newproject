"use client"

import { useState } from "react"
import { SiteHeader } from "@/components/site-header"
import { ConverterSection } from "@/components/converter-section"
import { HowToUse } from "@/components/how-to-use"
import { SiteFooter } from "@/components/site-footer"
import { AdBanner } from "@/components/ad-banner"
import { CONVERTERS, type ConverterId } from "@/lib/converters"

export default function Page() {
  const [active, setActive] = useState<ConverterId>("pdf-to-image")
  const config = CONVERTERS.find((c) => c.id === active) ?? CONVERTERS[0]

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <SiteHeader active={active} onSelect={setActive} />

      {/* Top banner ad — directly below the header */}
      <AdBanner className="pt-4" label="Advertisement" />

      <main className="flex-1">
        <div className="px-4 py-10 md:py-14">
          <ConverterSection key={config.id} config={config} />
        </div>

        <div className="border-t border-border bg-muted/30 px-4 py-12 md:py-16">
          <HowToUse />
        </div>
      </main>

      {/* Bottom banner ad — just above the footer */}
      <AdBanner className="pb-8" label="Advertisement" />

      <SiteFooter />
    </div>
  )
}
