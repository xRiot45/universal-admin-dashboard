import { AppError } from "@/lib/types/errors"

export interface ParsedCsv {
  headers: string[]
  rows: string[][]
}

function csvError(message: string): AppError {
  return new AppError({
    code: "VALIDATION_ERROR",
    message,
  })
}

export function parseCsv(input: string): ParsedCsv {
  const text = input.replace(/^\uFEFF/, "")

  if (!text.trim()) {
    throw csvError("The CSV file is empty.")
  }

  const records: string[][] = []
  let row: string[] = []
  let cell = ""
  let inQuotes = false

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]

    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          cell += '"'
          index += 1
        } else {
          inQuotes = false
        }
      } else if (char === "\r" && text[index + 1] === "\n") {
        cell += "\n"
        index += 1
      } else {
        cell += char
      }
      continue
    }

    if (char === '"') {
      if (cell.trim().length === 0) {
        cell = ""
        inQuotes = true
      } else {
        cell += char
      }
      continue
    }

    if (char === ",") {
      row.push(cell.trim())
      cell = ""
      continue
    }

    if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") {
        index += 1
      }

      row.push(cell.trim())
      records.push(row)
      row = []
      cell = ""
      continue
    }

    cell += char
  }

  if (inQuotes) {
    throw csvError("The CSV file has an unclosed quoted value.")
  }

  row.push(cell.trim())

  if (row.some((value) => value.length > 0)) {
    records.push(row)
  }

  const [headerRecord, ...dataRecords] = records.filter((record) =>
    record.some((value) => value.length > 0)
  )

  if (!headerRecord || headerRecord.length === 0) {
    throw csvError("The CSV file needs a header row.")
  }

  const headers = headerRecord.map((header) => header.trim().toLowerCase())

  if (headers.some((header) => header.length === 0)) {
    throw csvError("Every CSV column needs a header.")
  }

  if (new Set(headers).size !== headers.length) {
    throw csvError("The CSV header row contains duplicate columns.")
  }

  return {
    headers,
    rows: dataRecords.map((record) => record.map((value) => value.trim())),
  }
}
