function isNumeric(value: string): boolean {
  return /^-?\d+(?:\.\d+)?$/.test(value)
}

export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return ""
  }

  let text = String(value)

  if (/^[=+@]/.test(text) || (text.startsWith("-") && !isNumeric(text))) {
    text = `'${text}`
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }

  return text
}

export function toCsv(
  columns: { key: string; label: string }[],
  rows: Record<string, unknown>[]
): string {
  const header = columns.map((column) => escapeCsvCell(column.label)).join(",")
  const body = rows.map((row) =>
    columns.map((column) => escapeCsvCell(row[column.key])).join(",")
  )

  return `\uFEFF${[header, ...body].join("\r\n")}\r\n`
}

export function sanitizeCsvFilename(filename: string): string {
  const base = filename
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")

  const safe = (base || "export").toLowerCase()
  return safe.endsWith(".csv") ? safe : `${safe}.csv`
}

export function downloadCsv(filename: string, content: string): void {
  if (typeof window === "undefined") {
    return
  }

  const blob = new Blob([content], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")

  anchor.href = url
  anchor.download = sanitizeCsvFilename(filename)
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
