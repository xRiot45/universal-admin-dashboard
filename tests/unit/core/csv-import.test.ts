import { describe, expect, it } from "vitest"

import { parseCsv } from "@/lib/utils/csv-import"

describe("parseCsv", () => {
  it("parses a basic CSV with CRLF and BOM", () => {
    expect(parseCsv("\uFEFFName,Email\r\nJane,jane@example.com\r\n")).toEqual({
      headers: ["name", "email"],
      rows: [["Jane", "jane@example.com"]],
    })
  })

  it("handles quoted commas, escaped quotes, and newlines", () => {
    const parsed = parseCsv(
      'name,note\n"Jane, Doe","Said ""hello""\nsecond line"\n'
    )

    expect(parsed.rows[0]).toEqual(["Jane, Doe", 'Said "hello"\nsecond line'])
  })

  it("rejects duplicate and empty headers", () => {
    expect(() => parseCsv("name,name\nA,B\n")).toThrow(/duplicate/i)
    expect(() => parseCsv("name,\nA,B\n")).toThrow(/header/i)
  })

  it("rejects an unclosed quote", () => {
    expect(() => parseCsv('name,email\n"Jane,jane@example.com\n')).toThrow(
      /unclosed/i
    )
  })

  it("rejects an empty file", () => {
    expect(() => parseCsv("   \n")).toThrow(/empty/i)
  })
})
