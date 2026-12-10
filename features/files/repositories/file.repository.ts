import type {
  PaginatedResult,
  PaginationParams,
  SortParams,
} from "@/lib/types/data"

import type {
  CreateFileInput,
  FileFilters,
  FileItem,
} from "../types/file.types"

export interface FileRepository {
  findAll(
    filters: FileFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<FileItem>>

  findById(id: string): Promise<FileItem | null>
  create(input: CreateFileInput): Promise<FileItem>
  delete(id: string): Promise<void>
  nameExists(folderId: string | null, name: string): Promise<boolean>
}
