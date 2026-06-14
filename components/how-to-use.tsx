import { MousePointerClick, UploadCloud, Wand2, Download } from "lucide-react"

const STEPS = [
  {
    icon: MousePointerClick,
    title: "1. Pick a tool",
    description:
      "Choose the converter you need from the menu at the top — PDF to Image, Image to PDF, PDF to Excel, or CSV to Excel.",
  },
  {
    icon: UploadCloud,
    title: "2. Upload your file",
    description:
      "Drag and drop your file into the box, or click to browse. Only supported file types are accepted.",
  },
  {
    icon: Wand2,
    title: "3. Click convert",
    description:
      "Review the selected file in the list, then hit the Convert button and watch the progress bar do its thing.",
  },
  {
    icon: Download,
    title: "4. Download result",
    description:
      "Once processing finishes, download your converted file instantly. No sign-up required.",
  },
]

export function HowToUse() {
  return (
    <section
      aria-labelledby="how-to-use-heading"
      className="mx-auto w-full max-w-5xl"
    >
      <div className="mb-8 text-center">
        <h2
          id="how-to-use-heading"
          className="text-balance text-xl font-semibold tracking-tight text-foreground md:text-2xl"
        >
          How to use FileFlow
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-pretty text-sm text-muted-foreground">
          Convert any supported file in four simple steps — it only takes a few seconds.
        </p>
      </div>

      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step) => (
          <li
            key={step.title}
            className="rounded-xl border border-border bg-card p-5"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-primary">
              <step.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 text-sm font-semibold text-foreground">
              {step.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
