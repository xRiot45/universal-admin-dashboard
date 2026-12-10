import { describe, expect, it } from "vitest"

import {
  downloadCsv,
  escapeCsvCell,
  sanitizeCsvFilename,
  toCsv,
} from "@/lib/utils/csv"

describe("csv utility", () => {
  it("escapes commas, quotes, and newlines", () => {
    expect(escapeCsvCell("a,b")).toBe('"a,b"')
    expect(escapeCsvCell('a"b')).toBe('"a""b"')
    expect(escapeCsvCell("a\nb")).toBe('"a\nb"')
  })

  it("prevents formula injection", () => {
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)")
    expect(escapeCsvCell("+hello")).toBe("'+hello")
    expect(escapeCsvCell("-12")).toBe("-12")
    expect(escapeCsvCell("-hello")).toBe("'-hello")
    expect(escapeCsvCell("@name")).toBe("'@name")
  })

  it("writes a BOM, header, and CRLF rows", () => {
    const csv = toCsv(
      [
        { key: "name", label: "Name" },
        { key: "amount", label: "Amount" },
      ],
      [{ name: "Growth", amount: 99 }]
    )

    expect(csv.startsWith("\uFEFF")).toBe(true)
    expect(csv).toContain("Name,Amount\r\n")
    expect(csv).toContain("Growth,99\r\n")
  })

  it("sanitizes filenames", () => {
    expect(sanitizeCsvFilename("Report / Q4 2026")).toBe("report-q4-2026.csv")
    expect(sanitizeCsvFilename("report.csv")).toBe("report.csv")
  })

  it("does not download during server rendering", () => {
    expect(() => downloadCsv("report", "a,b")).not.toThrow()
  })
})
