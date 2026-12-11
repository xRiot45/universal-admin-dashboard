import type { Role } from "@/features/roles"
import { parseCsv } from "@/lib/utils/csv-import"

import { createUserSchema } from "../schemas/user.schema"
import type { CreateUserInput, UserStatus } from "../types/user.types"

export const USER_IMPORT_MAX_ROWS = 50
export const USER_IMPORT_MAX_BYTES = 1024 * 1024
export const USER_IMPORT_REQUIRED_HEADERS = ["name", "email", "role"] as const
export const USER_IMPORT_HEADERS = ["name", "email", "role", "status"] as const

export interface UserImportRow {
  line: number
  name: string
  email: string
  role: string
  status: string
  roleId?: string
  errors: string[]
  imported?: boolean
  input?: CreateUserInput
}

export interface UserImportResult {
  rows: UserImportRow[]
  fileErrors: string[]
}

export function parseUserImport(
  text: string,
  roles: Role[],
  existingEmails: Set<string>
): UserImportResult {
  const fileErrors: string[] = []
  let parsed: ReturnType<typeof parseCsv>

  try {
    parsed = parseCsv(text)
  } catch (cause) {
    return {
      rows: [],
      fileErrors: [
        cause instanceof Error ? cause.message : "The CSV file is invalid.",
      ],
    }
  }

  const missingHeaders = USER_IMPORT_REQUIRED_HEADERS.filter(
    (header) => !parsed.headers.includes(header)
  )

  if (missingHeaders.length > 0) {
    return {
      rows: [],
      fileErrors: [
        `Missing required column${missingHeaders.length === 1 ? "" : "s"}: ${missingHeaders.join(", ")}.`,
      ],
    }
  }

  if (parsed.rows.length > USER_IMPORT_MAX_ROWS) {
    return {
      rows: [],
      fileErrors: [
        `The CSV contains ${parsed.rows.length} rows. The limit is ${USER_IMPORT_MAX_ROWS}.`,
      ],
    }
  }

  const headerIndex = Object.fromEntries(
    parsed.headers.map((header, index) => [header, index])
  )
  const roleByName = new Map<string, Role>()
  const seenEmails = new Set<string>()

  for (const role of roles) {
    roleByName.set(role.name.trim().toLowerCase(), role)
    roleByName.set(role.key.trim().toLowerCase(), role)
  }

  const rows = parsed.rows.map((record, index) => {
    const name = record[headerIndex.name ?? -1]?.trim() ?? ""
    const email = record[headerIndex.email ?? -1]?.trim().toLowerCase() ?? ""
    const role = record[headerIndex.role ?? -1]?.trim() ?? ""
    const status = record[headerIndex.status ?? -1]?.trim().toLowerCase() ?? ""
    const statusValue = (status || "active") as UserStatus
    const errors: string[] = []
    const roleMatch = roleByName.get(role.toLowerCase())

    if (!roleMatch) {
      errors.push(role ? `Unknown role: ${role}.` : "Role is required.")
    }

    if (existingEmails.has(email)) {
      errors.push("A user with this email already exists.")
    }

    if (email && seenEmails.has(email)) {
      errors.push("This email appears more than once in the file.")
    }

    if (email) {
      seenEmails.add(email)
    }

    let input: CreateUserInput | undefined

    if (roleMatch) {
      const validation = createUserSchema.safeParse({
        name,
        email,
        roleId: roleMatch.id,
        status: statusValue,
      })

      if (validation.success) {
        input = validation.data
      } else {
        errors.push(
          ...validation.error.issues.map((issue) =>
            issue.path.length > 0
              ? `${issue.path.join(".")}: ${issue.message}`
              : issue.message
          )
        )
      }
    }

    return {
      line: index + 2,
      name,
      email,
      role,
      status: status || "active",
      roleId: roleMatch?.id,
      errors: [...new Set(errors)],
      input: errors.length === 0 ? input : undefined,
    }
  })

  return { rows, fileErrors }
}

export function getUserImportTemplate(): string {
  return `${USER_IMPORT_HEADERS.join(",")}\r\n`
}
