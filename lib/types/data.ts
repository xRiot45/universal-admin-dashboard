export interface PaginationParams {
  page: number
  pageSize: number
}

export interface SortParams {
  id: string
  desc: boolean
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type DataSource = "mock" | "api"
export type MockPersistenceMode = "memory" | "local"
