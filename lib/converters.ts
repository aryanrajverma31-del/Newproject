import {
  FileImage,
  FileText,
  FileSpreadsheet,
  Table2,
  type LucideIcon,
} from "lucide-react"

export type ConverterId =
  | "pdf-to-image"
  | "image-to-pdf"
  | "pdf-to-excel"
  | "csv-to-excel"

export interface ConverterConfig {
  id: ConverterId
  label: string
  title: string
  description: string
  icon: LucideIcon
  /** Comma separated value for the native file input `accept` attribute */
  accept: string
  /** MIME types or extensions allowed, used for validation */
  allowedTypes: string[]
  /** Allowed file extensions (lowercase, without dot) */
  allowedExtensions: string[]
  /** Whether multiple files can be selected at once */
  multiple: boolean
  uploadHint: string
  /** Resulting file extension after conversion */
  outputExtension: string
}

export const CONVERTERS: ConverterConfig[] = [
  {
    id: "pdf-to-image",
    label: "PDF to Image",
    title: "PDF to Image Converter",
    description: "Turn each page of your PDF document into high-quality JPG or PNG images.",
    icon: FileImage,
    accept: "application/pdf,.pdf",
    allowedTypes: ["application/pdf"],
    allowedExtensions: ["pdf"],
    multiple: false,
    uploadHint: "Only PDF files are supported (max 25MB).",
    outputExtension: "zip",
  },
  {
    id: "image-to-pdf",
    label: "Image to PDF",
    title: "Image to PDF Converter",
    description: "Combine JPG, PNG, or WEBP images into a single, shareable PDF document.",
    icon: FileText,
    accept: "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp",
    allowedTypes: ["image/png", "image/jpeg", "image/webp"],
    allowedExtensions: ["png", "jpg", "jpeg", "webp"],
    multiple: true,
    uploadHint: "Only image files (PNG, JPG, WEBP) are supported.",
    outputExtension: "pdf",
  },
  {
    id: "pdf-to-excel",
    label: "PDF to Excel",
    title: "PDF to Excel Converter",
    description: "Extract tables and data from your PDF files into an editable Excel spreadsheet.",
    icon: FileSpreadsheet,
    accept: "application/pdf,.pdf",
    allowedTypes: ["application/pdf"],
    allowedExtensions: ["pdf"],
    multiple: false,
    uploadHint: "Only PDF files are supported (max 25MB).",
    outputExtension: "xlsx",
  },
  {
    id: "csv-to-excel",
    label: "CSV to Excel",
    title: "CSV to Excel Converter",
    description: "Transform your CSV data into a clean, formatted Excel (XLSX) workbook.",
    icon: Table2,
    accept: "text/csv,.csv",
    allowedTypes: ["text/csv", "application/vnd.ms-excel"],
    allowedExtensions: ["csv"],
    multiple: false,
    uploadHint: "Only CSV files are supported.",
    outputExtension: "xlsx",
  },
]

export function getExtension(name: string): string {
  const parts = name.split(".")
  return parts.length > 1 ? parts.pop()!.toLowerCase() : ""
}

export function isFileValid(file: File, config: ConverterConfig): boolean {
  const ext = getExtension(file.name)
  const typeOk = file.type ? config.allowedTypes.includes(file.type) : false
  const extOk = config.allowedExtensions.includes(ext)
  return typeOk || extOk
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const value = bytes / Math.pow(1024, i)
  return `${value.toFixed(value < 10 && i > 0 ? 1 : 0)} ${units[i]}`
}
