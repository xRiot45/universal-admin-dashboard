import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import { getMockIpAddress } from "@/lib/utils/mock-ip"
import { parseWithSchema } from "@/lib/utils/validation"

import type { AuditLogRepository } from "@/features/audit-logs/repositories/audit-log.repository"
import { isKnownFolderId } from "../config/file-folders"
import { createFileSchema } from "../schemas/file.schema"
import type {
  CreateFileInput,
  FileFilters,
  FileItem,
} from "../types/file.types"
import type { FileRepository } from "../repositories/file.repository"

interface FileMutationContext {
  actorId: string
}

export class FileService {
  constructor(
    private readonly files: FileRepository,
    private readonly auditLogs: AuditLogRepository
  ) {}

  async list(
    filters: FileFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<FileItem>> {
    return this.files.findAll(filters, pagination, sort)
  }

  async getById(id: string): Promise<FileItem> {
    const file = await this.files.findById(id)

    if (!file) {
      throw new AppError({
        code: "NOT_FOUND",
        message: `File ${id} was not found.`,
      })
    }

    return file
  }

  async create(
    input: CreateFileInput,
    context: FileMutationContext
  ): Promise<FileItem> {
    const parsed = parseWithSchema(createFileSchema, input)

    if (!isKnownFolderId(parsed.folderId)) {
      throw new AppError({
        code: "VALIDATION_ERROR",
        message: "The selected folder does not exist.",
        details: { folderId: parsed.folderId },
      })
    }

    if (await this.files.nameExists(parsed.folderId, parsed.name)) {
      throw new AppError({
        code: "CONFLICT",
        message: "A file with this name already exists in this folder.",
        details: { name: parsed.name, folderId: parsed.folderId },
      })
    }

    const created = await this.files.create(parsed)

    try {
      await this.auditLogs.create({
        actorId: context.actorId,
        action: "file.uploaded",
        entityType: "file",
        entityId: created.id,
        summary: `Uploaded file ${created.name}.`,
        metadata: {
          folderId: created.folderId,
          size: created.size,
          mimeType: created.mimeType,
        },
        ipAddress: getMockIpAddress(context.actorId),
      })
    } catch {
      // Audit is best-effort and must not fail the upload.
    }

    return created
  }

  async delete(id: string, context: FileMutationContext): Promise<void> {
    const file = await this.getById(id)

    await this.files.delete(id)

    try {
      await this.auditLogs.create({
        actorId: context.actorId,
        action: "file.deleted",
        entityType: "file",
        entityId: file.id,
        summary: `Deleted file ${file.name}.`,
        metadata: {
          folderId: file.folderId,
          size: file.size,
        },
        ipAddress: getMockIpAddress(context.actorId),
      })
    } catch {
      // Audit is best-effort and must not fail the delete.
    }
  }
}
