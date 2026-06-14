"use client"

import { useCallback, useRef, useState } from "react"
import { UploadCloud } from "lucide-react"
import {
  isFileValid,
  type ConverterConfig,
} from "@/lib/converters"
import { cn } from "@/lib/utils"

interface FileUploaderProps {
  config: ConverterConfig
  onFilesAccepted: (files: File[]) => void
  onError: (message: string) => void
  disabled?: boolean
}

export function FileUploader({
  config,
  onFilesAccepted,
  onError,
  disabled,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return
      const incoming = Array.from(fileList)

      const valid: File[] = []
      const invalid: string[] = []
      for (const file of incoming) {
        if (isFileValid(file, config)) {
          valid.push(file)
        } else {
          invalid.push(file.name)
        }
      }

      if (invalid.length > 0) {
        onError(
          `${invalid.join(", ")} ${invalid.length > 1 ? "are" : "is"} not supported. ${config.uploadHint}`,
        )
      }

      if (valid.length > 0) {
        onFilesAccepted(config.multiple ? valid : [valid[0]])
      }
    },
    [config, onFilesAccepted, onError],
  )

  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setIsDragging(false)
      if (disabled) return
      handleFiles(e.dataTransfer.files)
    },
    [disabled, handleFiles],
  )

  return (
    <div
      role="button"
      tabIndex={0}
      aria-disabled={disabled}
      aria-label={`Upload files for ${config.title}. ${config.uploadHint}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled) {
          e.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled) setIsDragging(true)
      }}
      onDragLeave={(e) => {
        e.preventDefault()
        setIsDragging(false)
      }}
      onDrop={onDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isDragging
          ? "border-primary bg-accent"
          : "border-border bg-muted/40 hover:border-primary/60 hover:bg-accent/60",
        disabled && "pointer-events-none opacity-60",
      )}
    >
      <span
        className={cn(
          "flex h-14 w-14 items-center justify-center rounded-full transition-colors",
          isDragging ? "bg-primary text-primary-foreground" : "bg-accent text-primary",
        )}
      >
        <UploadCloud className="h-7 w-7" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-base font-medium text-foreground">
          {isDragging ? "Drop your files here" : "Drag & drop files here"}
        </p>
        <p className="text-sm text-muted-foreground">
          or <span className="font-medium text-primary">browse</span> from your device
        </p>
      </div>
      <p className="text-xs text-muted-foreground">{config.uploadHint}</p>

      <input
        ref={inputRef}
        type="file"
        accept={config.accept}
        multiple={config.multiple}
        className="sr-only"
        onChange={(e) => {
          handleFiles(e.target.files)
          e.target.value = ""
        }}
      />
    </div>
  )
}
