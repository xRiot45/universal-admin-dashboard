import type { CustomRoleKey } from "../types/role.types"

const MAX_ROLE_KEY_LENGTH = 64

function slugifyRoleName(name: string): string {
  return name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
}

export function generateCustomRoleKey(name: string): CustomRoleKey {
  const slug = slugifyRoleName(name) || "role"
  const key = `custom_${slug}`

  return key.slice(0, MAX_ROLE_KEY_LENGTH).replace(/_+$/g, "") as CustomRoleKey
}

export function ensureUniqueRoleKey(
  baseKey: CustomRoleKey,
  existingKeys: readonly string[]
): CustomRoleKey {
  const used = new Set(existingKeys)

  if (!used.has(baseKey)) {
    return baseKey
  }

  let suffix = 2

  while (suffix < 10_000) {
    const marker = `_${suffix}`
    const candidate = `${baseKey.slice(0, MAX_ROLE_KEY_LENGTH - marker.length)}${marker}`

    if (!used.has(candidate)) {
      return candidate as CustomRoleKey
    }

    suffix += 1
  }

  throw new Error("A unique custom role key could not be generated.")
}
