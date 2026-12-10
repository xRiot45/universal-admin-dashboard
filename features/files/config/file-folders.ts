import type { FileFolder } from "../types/file.types"

export const FILE_FOLDERS: FileFolder[] = [
  { id: "documents", name: "Documents", parentId: null },
  { id: "contracts", name: "Contracts", parentId: "documents" },
  { id: "policies", name: "Policies", parentId: "documents" },
  { id: "finance", name: "Finance", parentId: null },
  { id: "invoices", name: "Invoices", parentId: "finance" },
  { id: "statements", name: "Statements", parentId: "finance" },
  { id: "images", name: "Images", parentId: null },
]

const FOLDER_BY_ID = new Map(FILE_FOLDERS.map((folder) => [folder.id, folder]))

export function getFolderById(id: string | null): FileFolder | null {
  return id ? (FOLDER_BY_ID.get(id) ?? null) : null
}

export function isKnownFolderId(id: string | null): boolean {
  return id === null || FOLDER_BY_ID.has(id)
}

export function getFolderBreadcrumbs(folderId: string | null): FileFolder[] {
  const breadcrumbs: FileFolder[] = []
  let current = getFolderById(folderId)
  let guard = 0

  while (current && guard < 20) {
    breadcrumbs.unshift(current)
    current = getFolderById(current.parentId)
    guard += 1
  }

  return breadcrumbs
}

export function getFolderDescendantIds(folderId: string | null): string[] {
  if (!folderId) {
    return []
  }

  const descendants: string[] = []
  const queue = [folderId]

  while (queue.length > 0) {
    const current = queue.shift()!

    for (const folder of FILE_FOLDERS) {
      if (folder.parentId === current) {
        descendants.push(folder.id)
        queue.push(folder.id)
      }
    }
  }

  return descendants
}

export interface FileFolderNode extends FileFolder {
  children: FileFolderNode[]
}

export function buildFolderTree(): FileFolderNode[] {
  const nodes = new Map<string, FileFolderNode>(
    FILE_FOLDERS.map((folder) => [folder.id, { ...folder, children: [] }])
  )
  const roots: FileFolderNode[] = []

  for (const folder of FILE_FOLDERS) {
    const node = nodes.get(folder.id)!

    if (folder.parentId) {
      nodes.get(folder.parentId)?.children.push(node)
    } else {
      roots.push(node)
    }
  }

  return roots
}
