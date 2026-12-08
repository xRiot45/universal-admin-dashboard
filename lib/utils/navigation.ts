import {
  NAVIGATION_GROUPS,
  NAVIGATION_ITEMS,
  type NavigationItem,
  type NavigationItemId,
} from "@/composition/registries/navigation.registry"

export interface BreadcrumbItem {
  label: string
  href?: string
}

const GROUP_LABELS = new Map(
  NAVIGATION_GROUPS.map((group) => [group.id, group.label])
)

const ITEM_BY_ID = new Map(
  NAVIGATION_ITEMS.map((item) => [item.id, item] as const)
)

function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.replace(/\/+$/, "")
  }

  return pathname
}

export function getNavigationItemById(id: NavigationItemId): NavigationItem {
  const item = ITEM_BY_ID.get(id)

  if (!item) {
    throw new Error(`Unknown navigation item: ${id}`)
  }

  return item
}

export function getActiveNavigationItem(
  pathname: string,
  items: NavigationItem[] = NAVIGATION_ITEMS
): NavigationItem | undefined {
  const current = normalizePathname(pathname)
  let active: NavigationItem | undefined

  for (const item of items) {
    const matches = current === item.href || current.startsWith(`${item.href}/`)

    if (!matches) {
      continue
    }

    if (!active || item.href.length > active.href.length) {
      active = item
    }
  }

  return active
}

export function getBreadcrumbs(
  pathname: string,
  items: NavigationItem[] = NAVIGATION_ITEMS
): BreadcrumbItem[] {
  const item = getActiveNavigationItem(pathname, items)

  if (!item) {
    return []
  }

  if (item.id === "dashboard") {
    return [{ label: item.label }]
  }

  const groupLabel = GROUP_LABELS.get(item.group)

  return groupLabel
    ? [{ label: groupLabel }, { label: item.label }]
    : [{ label: item.label }]
}

export function filterNavigationItems(
  query: string,
  items: NavigationItem[] = NAVIGATION_ITEMS
): NavigationItem[] {
  const needle = query.trim().toLowerCase()

  if (!needle) {
    return items
  }

  return items.filter((item) => {
    const groupLabel = GROUP_LABELS.get(item.group) ?? ""

    return [item.label, item.description, groupLabel].some((value) =>
      value.toLowerCase().includes(needle)
    )
  })
}
