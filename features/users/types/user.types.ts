export type UserStatus = "active" | "inactive" | "invited" | "suspended"

export interface User {
  id: string
  name: string
  email: string
  roleId: string
  status: UserStatus
  avatar?: string
  createdAt: string
  updatedAt: string
}

export interface UserFilters {
  search?: string
  roleId?: string[]
  status?: UserStatus[]
}

export interface CreateUserInput {
  name: string
  email: string
  roleId: string
  status?: UserStatus
}

export type UpdateUserInput = Partial<CreateUserInput> & {
  avatar?: string | null
}
