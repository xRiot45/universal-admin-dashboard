import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"
import { AppError } from "@/lib/types/errors"
import {
  applySort,
  matchesSearch,
  normalizePagination,
  paginate,
} from "@/lib/utils/query"

import type {
  CreateFileInput,
  FileFilters,
  FileItem,
} from "@/features/files/types/file.types"
import type { FileRepository } from "@/features/files/repositories/file.repository"
import type { MockDatabase } from "@/infrastructure/mock/store/mock-database"
import { nextId } from "@/infrastructure/mock/store/next-id"

const SORT_FIELDS = new Set([
  "name",
  "category",
  "size",
  "createdAt",
  "updatedAt",
])
const DEFAULT_SORT: SortParams[] = [{ id: "name", desc: false }]

export class MockFileRepository implements FileRepository {
  constructor(private readonly database: MockDatabase) {}

  async findAll(
    filters: FileFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<FileItem>> {
    const files = this.database
      .getSnapshot()
      .files.filter(
        (file) =>
          matchesSearch([file.name, file.mimeType], filters.search) &&
          (filters.folderId === undefined ||
            file.folderId === filters.folderId) &&
          (!filters.category || file.category === filters.category)
      )

    return paginate(
      applySort(files, sort, SORT_FIELDS, DEFAULT_SORT),
      normalizePagination(pagination)
    )
  }

  async findById(id: string): Promise<FileItem | null> {
    return (
      this.database.getSnapshot().files.find((file) => file.id === id) ?? null
    )
  }

  async create(input: CreateFileInput): Promise<FileItem> {
    const now = this.database.clock.now().toISOString()
    let created: FileItem | null = null

    this.database.mutate((draft) => {
      created = {
        ...input,
        id: nextId(draft, "files"),
        createdAt: now,
        updatedAt: now,
      }
      draft.files.unshift(created)
    })

    if (!created) {
      throw new AppError({
        code: "UNKNOWN",
        message: "The file metadata could not be created.",
      })
    }

    return created
  }

  async delete(id: string): Promise<void> {
    this.database.mutate((draft) => {
      const index = draft.files.findIndex((file) => file.id === id)

      if (index === -1) {
        throw new AppError({
          code: "NOT_FOUND",
          message: `File ${id} was not found.`,
        })
      }

      draft.files.splice(index, 1)
    })
  }

  async nameExists(folderId: string | null, name: string): Promise<boolean> {
    const normalized = name.trim().toLowerCase()

    return this.database
      .getSnapshot()
      .files.some(
        (file) =>
          file.folderId === folderId && file.name.toLowerCase() === normalized
      )
  }
}
