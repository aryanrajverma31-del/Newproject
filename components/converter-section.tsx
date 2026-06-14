"use client"

import { useEffect, useRef, useState } from "react"
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { FileUploader } from "@/components/file-uploader"
import {
  formatFileSize,
  getExtension,
  type ConverterConfig,
} from "@/lib/converters"
import {
  csvToExcel,
  imagesToPdf,
  pdfToImagesZip,
} from "@/lib/client-conversions"

type Status = "idle" | "processing" | "done"

interface ConverterSectionProps {
  config: ConverterConfig
}

export function ConverterSection({ config }: ConverterSectionProps) {
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [progress, setProgress] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const resultBlobRef = useRef<Blob | null>(null)

  // Reset everything when the user switches converter tabs.
  useEffect(() => {
    setFiles([])
    setError(null)
    setStatus("idle")
    setProgress(0)
    resultBlobRef.current = null
    if (timerRef.current) clearInterval(timerRef.current)
  }, [config.id])

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const handleFilesAccepted = (accepted: File[]) => {
    setError(null)
    setStatus("idle")
    setProgress(0)
    setFiles((prev) =>
      config.multiple ? mergeUnique(prev, accepted) : accepted,
    )
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
    setStatus("idle")
    setProgress(0)
  }

  const clearAll = () => {
    setFiles([])
    setError(null)
    setStatus("idle")
    setProgress(0)
    resultBlobRef.current = null
  }

  const startFakeProgress = (cap = 100, onComplete?: () => void) => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + Math.random() * 18 + 6
        if (next >= cap) {
          if (timerRef.current) clearInterval(timerRef.current)
          if (cap >= 100) {
            setStatus("done")
            onComplete?.()
          }
          return cap
        }
        return next
      })
    }, 320)
  }

  const handleConvert = () => {
    if (files.length === 0) return
    setStatus("processing")
    setProgress(0)
    resultBlobRef.current = null
    runConversion()
  }

  const finishWithError = (err: unknown) => {
    if (timerRef.current) clearInterval(timerRef.current)
    setStatus("idle")
    setProgress(0)
    setError(
      err instanceof Error ? err.message : "Conversion failed. Please try again.",
    )
  }

  const finishWithBlob = (blob: Blob) => {
    if (timerRef.current) clearInterval(timerRef.current)
    resultBlobRef.current = blob
    setProgress(100)
    setStatus("done")
  }

  const runConversion = async () => {
    try {
      switch (config.id) {
        case "pdf-to-excel": {
          // Real Gemini-powered table extraction on the server.
          startFakeProgress(90)
          const body = new FormData()
          body.append("file", files[0])
          const res = await fetch("/api/pdf-to-excel", {
            method: "POST",
            body,
          })
          if (!res.ok) {
            let message = "Conversion failed. Please try again."
            try {
              const data = await res.json()
              if (data?.error) message = data.error
            } catch {
              /* not JSON */
            }
            throw new Error(message)
          }
          finishWithBlob(await res.blob())
          break
        }
        case "csv-to-excel": {
          startFakeProgress(90)
          finishWithBlob(await csvToExcel(files[0]))
          break
        }
        case "image-to-pdf": {
          startFakeProgress(90)
          finishWithBlob(await imagesToPdf(files))
          break
        }
        case "pdf-to-image": {
          // Real progress driven by per-page rendering.
          if (timerRef.current) clearInterval(timerRef.current)
          const blob = await pdfToImagesZip(files[0], (ratio) =>
            setProgress(Math.max(5, Math.round(ratio * 95))),
          )
          finishWithBlob(blob)
          break
        }
      }
    } catch (err) {
      finishWithError(err)
    }
  }

  const outputName =
    files.length > 0
      ? `${stripExtension(files[0].name)}${files.length > 1 ? `-and-${files.length - 1}-more` : ""}.${config.outputExtension}`
      : `converted.${config.outputExtension}`

  return (
    <section
      aria-labelledby="converter-heading"
      className="mx-auto w-full max-w-3xl"
    >
      <div className="mb-6 text-center">
        <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Fast & secure conversion
        </span>
        <h1
          id="converter-heading"
          className="text-balance text-2xl font-semibold tracking-tight text-foreground md:text-3xl"
        >
          {config.title}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-pretty text-sm text-muted-foreground md:text-base">
          {config.description}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm md:p-6">
        <FileUploader
          config={config}
          onFilesAccepted={handleFilesAccepted}
          onError={(message) => setError(message)}
          disabled={status === "processing"}
        />

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setError(null)}
              className="ml-auto shrink-0 rounded p-0.5 hover:bg-destructive/10"
              aria-label="Dismiss error"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {files.length > 0 && (
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-medium text-foreground">
                Selected file{files.length > 1 ? `s (${files.length})` : ""}
              </h2>
              <button
                type="button"
                onClick={clearAll}
                disabled={status === "processing"}
                className="flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear all
              </button>
            </div>
            <ul className="space-y-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-3 rounded-lg border border-border bg-muted/40 px-3 py-2.5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-[11px] font-semibold uppercase text-primary">
                    {getExtension(file.name) || "?"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    disabled={status === "processing"}
                    className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {status === "processing" && (
          <div className="mt-5" aria-live="polite">
            <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1.5 text-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Converting your file{files.length > 1 ? "s" : ""}…
              </span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-secondary"
              role="progressbar"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {status === "done" && (
          <div
            className="mt-5 flex flex-col items-center gap-3 rounded-xl border border-primary/30 bg-accent/60 px-4 py-5 text-center"
            aria-live="polite"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/15 text-primary">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">
                Conversion complete!
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Your file is ready: <span className="font-medium">{outputName}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                type="button"
                onClick={() => {
                  // Use the real converted file when available, otherwise a demo file.
                  const blob =
                    resultBlobRef.current ??
                    new Blob(
                      [`Converted output for ${outputName} (demo file).`],
                      { type: "text/plain" },
                    )
                  const url = URL.createObjectURL(blob)
                  const a = document.createElement("a")
                  a.href = url
                  a.download = outputName
                  a.click()
                  URL.revokeObjectURL(url)
                }}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download result
              </Button>
              <Button type="button" variant="outline" onClick={clearAll}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Convert another
              </Button>
            </div>
          </div>
        )}

        {status !== "done" && (
          <Button
            type="button"
            size="lg"
            className="mt-5 w-full"
            disabled={files.length === 0 || status === "processing"}
            onClick={handleConvert}
          >
            {status === "processing" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Converting…
              </>
            ) : (
              `Convert ${files.length > 0 ? `${files.length} file${files.length > 1 ? "s" : ""}` : ""}`.trim()
            )}
          </Button>
        )}
      </div>
    </section>
  )
}

function stripExtension(name: string): string {
  const i = name.lastIndexOf(".")
  return i > 0 ? name.slice(0, i) : name
}

function mergeUnique(prev: File[], incoming: File[]): File[] {
  const seen = new Set(prev.map((f) => `${f.name}-${f.size}`))
  const merged = [...prev]
  for (const file of incoming) {
    const key = `${file.name}-${file.size}`
    if (!seen.has(key)) {
      seen.add(key)
      merged.push(file)
    }
  }
  return merged
}
