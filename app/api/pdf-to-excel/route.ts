import { google } from "@ai-sdk/google"
import { generateText, Output } from "ai"
import { z } from "zod"
import * as XLSX from "xlsx"

// Gemini + AI SDK must run on the Node.js runtime, never edge.
export const runtime = "nodejs"
export const maxDuration = 60

const TableSchema = z.object({
  sheets: z
    .array(
      z.object({
        name: z.string().describe("Short sheet/table name"),
        headers: z.array(z.string()).describe("Column header labels"),
        rows: z
          .array(z.array(z.string()))
          .describe("Each row is an array of cell values aligned to headers"),
      }),
    )
    .describe("All tables/data tables detected in the PDF"),
})

export async function POST(req: Request) {
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return Response.json(
      { error: "Gemini API key is not configured." },
      { status: 500 },
    )
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file")

    if (!file || !(file instanceof File)) {
      return Response.json({ error: "No file provided." }, { status: 400 })
    }

    const bytes = new Uint8Array(await file.arrayBuffer())

    const { experimental_output: output } = await generateText({
      model: google("gemini-2.5-flash"),
      experimental_output: Output.object({ schema: TableSchema }),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract every table and structured data set from this PDF. Preserve the original column order and values. If the document has multiple distinct tables, return each as its own sheet. Keep all cell values as strings.",
            },
            {
              type: "file",
              data: bytes,
              mediaType: "application/pdf",
              filename: file.name,
            },
          ],
        },
      ],
    })

    const workbook = XLSX.utils.book_new()
    const sheets = output.sheets.length
      ? output.sheets
      : [{ name: "Sheet1", headers: [], rows: [] }]

    sheets.forEach((sheet, index) => {
      const aoa = [sheet.headers, ...sheet.rows]
      const ws = XLSX.utils.aoa_to_sheet(aoa)
      const safeName = (sheet.name || `Sheet${index + 1}`).slice(0, 31)
      XLSX.utils.book_append_sheet(workbook, ws, safeName)
    })

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
    }) as Buffer

    return new Response(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${stripExt(file.name)}.xlsx"`,
      },
    })
  } catch (err) {
    console.log("[v0] pdf-to-excel error:", err)
    return Response.json(
      { error: "Failed to convert the PDF. Please try another file." },
      { status: 500 },
    )
  }
}

function stripExt(name: string): string {
  const i = name.lastIndexOf(".")
  return i > 0 ? name.slice(0, i) : name
}
