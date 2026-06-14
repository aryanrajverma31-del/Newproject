// Real, browser-side file conversions for everything except PDF -> Excel,
// which runs server-side via the Gemini-powered /api/pdf-to-excel route.

/** Parse a CSV file and build a formatted .xlsx workbook. */
export async function csvToExcel(file: File): Promise<Blob> {
  const [{ default: Papa }, XLSX] = await Promise.all([
    import("papaparse"),
    import("xlsx"),
  ])

  const text = await file.text()
  const parsed = Papa.parse<string[]>(text, {
    skipEmptyLines: true,
  })

  const rows = parsed.data as unknown as string[][]
  if (!rows || rows.length === 0) {
    throw new Error("The CSV file appears to be empty.")
  }

  const worksheet = XLSX.utils.aoa_to_sheet(rows)

  // Auto-size columns based on the longest cell in each column.
  const colWidths = rows[0].map((_, colIndex) => {
    let max = 10
    for (const row of rows) {
      const cell = row[colIndex]
      if (cell != null) max = Math.max(max, String(cell).length + 2)
    }
    return { wch: Math.min(max, 60) }
  })
  worksheet["!cols"] = colWidths

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1")

  const out = XLSX.write(workbook, { bookType: "xlsx", type: "array" })
  return new Blob([out], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
}

/** Combine one or more images into a single PDF document. */
export async function imagesToPdf(files: File[]): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib")
  const pdfDoc = await PDFDocument.create()

  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const type = file.type.toLowerCase()
    const name = file.name.toLowerCase()

    let image
    if (type.includes("png") || name.endsWith(".png")) {
      image = await pdfDoc.embedPng(bytes)
    } else if (
      type.includes("jpeg") ||
      type.includes("jpg") ||
      name.endsWith(".jpg") ||
      name.endsWith(".jpeg")
    ) {
      image = await pdfDoc.embedJpg(bytes)
    } else {
      // WEBP (and anything else) isn't natively embeddable, so re-encode to PNG.
      const pngBytes = await reencodeToPng(file)
      image = await pdfDoc.embedPng(pngBytes)
    }

    const page = pdfDoc.addPage([image.width, image.height])
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    })
  }

  const pdfBytes = await pdfDoc.save()
  // Copy into a fresh ArrayBuffer-backed view to satisfy the Blob typing.
  const buffer = new Uint8Array(pdfBytes)
  return new Blob([buffer], { type: "application/pdf" })
}

/** Render every page of a PDF to a PNG and bundle them into a .zip. */
export async function pdfToImagesZip(
  file: File,
  onProgress?: (ratio: number) => void,
): Promise<Blob> {
  const pdfjs = await import("pdfjs-dist")
  const { default: JSZip } = await import("jszip")

  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString()

  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const zip = new JSZip()
  const baseName = stripExtension(file.name)

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum)
    const viewport = page.getViewport({ scale: 2 })

    const canvas = document.createElement("canvas")
    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Unable to render PDF page to canvas.")

    await page.render({ canvas, canvasContext: ctx, viewport }).promise

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    )
    if (blob) {
      const buf = await blob.arrayBuffer()
      zip.file(
        `${baseName}-page-${String(pageNum).padStart(2, "0")}.png`,
        buf,
      )
    }

    onProgress?.(pageNum / pdf.numPages)
  }

  return zip.generateAsync({ type: "blob" })
}

/** Draw an image file onto a canvas and export it as PNG bytes. */
async function reencodeToPng(file: File): Promise<Uint8Array> {
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const canvas = document.createElement("canvas")
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("Unable to process image.")
    ctx.drawImage(img, 0, 0)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    )
    if (!blob) throw new Error("Unable to process image.")
    return new Uint8Array(await blob.arrayBuffer())
  } finally {
    URL.revokeObjectURL(url)
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Failed to load image."))
    img.src = src
  })
}

function stripExtension(name: string): string {
  const i = name.lastIndexOf(".")
  return i > 0 ? name.slice(0, i) : name
}
