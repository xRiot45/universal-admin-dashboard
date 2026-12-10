import { describe, expect, it } from "vitest"

import {
  buildFolderTree,
  getFolderBreadcrumbs,
  getFolderDescendantIds,
  isKnownFolderId,
} from "@/features/files/config/file-folders"
import { MAX_FILE_SIZE } from "@/features/files/schemas/file.schema"
import {
  getFileCategory,
  getPreviewKind,
  validateFileUpload,
} from "@/features/files/utils/file-validation"

describe("file folders", () => {
  it("builds a nested tree and breadcrumbs", () => {
    const tree = buildFolderTree()

    expect(tree.map((folder) => folder.id)).toEqual([
      "documents",
      "finance",
      "images",
    ])
    expect(
      getFolderBreadcrumbs("contracts").map((folder) => folder.name)
    ).toEqual(["Documents", "Contracts"])
    expect(getFolderDescendantIds("documents")).toEqual([
      "contracts",
      "policies",
    ])
  })

  it("validates known folder ids", () => {
    expect(isKnownFolderId(null)).toBe(true)
    expect(isKnownFolderId("documents")).toBe(true)
    expect(isKnownFolderId("missing")).toBe(false)
  })
})

describe("file upload validation", () => {
  it("accepts an image within the limit", () => {
    const result = validateFileUpload(
      { name: "photo.png", size: 1024, type: "image/png" },
      MAX_FILE_SIZE
    )

    expect(result.valid).toBe(true)
    expect(result.category).toBe("image")
    expect(result.previewKind).toBe("image")
  })

  it("rejects empty, oversized, and unsupported files", () => {
    expect(
      validateFileUpload(
        { name: "empty.txt", size: 0, type: "text/plain" },
        MAX_FILE_SIZE
      ).valid
    ).toBe(false)
    expect(
      validateFileUpload(
        { name: "large.pdf", size: MAX_FILE_SIZE + 1, type: "application/pdf" },
        MAX_FILE_SIZE
      ).valid
    ).toBe(false)
    expect(
      validateFileUpload(
        { name: "script.exe", size: 1024, type: "application/octet-stream" },
        MAX_FILE_SIZE
      ).valid
    ).toBe(false)
  })

  it("detects text, PDF, and spreadsheet categories", () => {
    expect(getFileCategory("notes.csv", "text/csv")).toBe("spreadsheet")
    expect(getFileCategory("policy.md", "text/markdown")).toBe("document")
    expect(getPreviewKind("notes.txt", "text/plain")).toBe("text")
    expect(getPreviewKind("report.pdf", "application/pdf")).toBe("pdf")
  })

  it("accepts a markdown file with a generic browser MIME", () => {
    const result = validateFileUpload(
      { name: "notes.md", size: 512, type: "" },
      MAX_FILE_SIZE
    )

    expect(result.valid).toBe(true)
    expect(result.category).toBe("document")
    expect(result.previewKind).toBe("text")
  })
})
