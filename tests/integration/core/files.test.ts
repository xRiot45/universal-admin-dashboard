import { describe, expect, it } from "vitest"

import { createCoreServices } from "../../helpers/core-services"

describe("files", () => {
  it("creates metadata and an audit entry", async () => {
    const { fileService, auditLogService } = createCoreServices()
    const before = await auditLogService.list(
      { action: ["file.uploaded"] },
      { page: 1, pageSize: 100 }
    )

    const file = await fileService.create(
      {
        name: "qa-upload.txt",
        folderId: "documents",
        category: "document",
        mimeType: "text/plain",
        size: 128,
        ownerId: "usr_0001",
        previewKind: "text",
      },
      { actorId: "usr_0001" }
    )

    expect(file.id).toBe("file_0019")

    const after = await auditLogService.list(
      { action: ["file.uploaded"] },
      { page: 1, pageSize: 100 }
    )

    expect(after.total).toBe(before.total + 1)
    expect(after.data[0]?.entityId).toBe(file.id)
    expect(after.data[0]?.ipAddress).toMatch(/^10\.0\./)
  })

  it("rejects duplicate names and invalid folders", async () => {
    const { fileService } = createCoreServices()
    const input = {
      name: "Q4-vendor-contract.pdf",
      folderId: "contracts",
      category: "document" as const,
      mimeType: "application/pdf",
      size: 1000,
      ownerId: "usr_0001",
      previewKind: "pdf" as const,
    }

    await expect(
      fileService.create(input, { actorId: "usr_0001" })
    ).rejects.toMatchObject({ code: "CONFLICT" })

    await expect(
      fileService.create(
        { ...input, name: "unique.pdf", folderId: "missing" },
        { actorId: "usr_0001" }
      )
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" })
  })

  it("deletes a file and writes an audit entry", async () => {
    const { fileService, auditLogService } = createCoreServices()
    const created = await fileService.create(
      {
        name: "delete-me.txt",
        folderId: null,
        category: "document",
        mimeType: "text/plain",
        size: 64,
        ownerId: "usr_0001",
        previewKind: "text",
      },
      { actorId: "usr_0001" }
    )

    await fileService.delete(created.id, { actorId: "usr_0001" })

    await expect(fileService.getById(created.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
    })

    const audits = await auditLogService.list(
      { action: ["file.deleted"] },
      { page: 1, pageSize: 10 }
    )

    expect(audits.total).toBe(1)
    expect(audits.data[0]?.entityId).toBe(created.id)
  })
})
