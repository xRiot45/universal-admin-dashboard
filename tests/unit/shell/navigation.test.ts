import { describe, expect, it } from "vitest"

import {
  NAVIGATION_GROUPS,
  NAVIGATION_ITEMS,
  type NavigationItem,
} from "@/composition/registries/navigation.registry"
import {
  filterNavigationItems,
  getActiveNavigationItem,
  getBreadcrumbs,
  getNavigationItemById,
} from "@/lib/utils/navigation"

describe("navigation registry", () => {
  it("keeps ids and hrefs unique", () => {
    expect(new Set(NAVIGATION_ITEMS.map((item) => item.id)).size).toBe(
      NAVIGATION_ITEMS.length
    )
    expect(new Set(NAVIGATION_ITEMS.map((item) => item.href)).size).toBe(
      NAVIGATION_ITEMS.length
    )
    expect(new Set(NAVIGATION_GROUPS.map((group) => group.id)).size).toBe(
      NAVIGATION_GROUPS.length
    )
  })

  it("exposes all phase 3 modules with root-relative hrefs", () => {
    expect(NAVIGATION_ITEMS).toHaveLength(11)

    for (const item of NAVIGATION_ITEMS) {
      expect(item.href.startsWith("/")).toBe(true)
      expect(item.label.length).toBeGreaterThan(0)
      expect(item.description.length).toBeGreaterThan(0)
    }
  })

  it("resolves a navigation item by id", () => {
    expect(getNavigationItemById("users")).toMatchObject({
      href: "/users",
      group: "manage",
    })
  })

  it("matches exact and nested active routes", () => {
    expect(getActiveNavigationItem("/users")?.id).toBe("users")
    expect(getActiveNavigationItem("/users/ada")?.id).toBe("users")
    expect(getActiveNavigationItem("/users-archive")).toBeUndefined()
    expect(getActiveNavigationItem("/")).toBeUndefined()
  })

  it("chooses the longest matching href", () => {
    const items: NavigationItem[] = [
      {
        id: "users",
        label: "Users",
        href: "/users",
        icon: "users",
        group: "manage",
        description: "All users",
        requiredPermissions: ["users.read"],
        enabled: true,
        phase: 7,
      },
      {
        id: "roles",
        label: "User roles",
        href: "/users/roles",
        icon: "shield-check",
        group: "manage",
        description: "Roles",
        requiredPermissions: ["roles.read"],
        enabled: true,
        phase: 7,
      },
    ]

    expect(getActiveNavigationItem("/users/roles/editor", items)?.id).toBe(
      "roles"
    )
  })

  it("builds dashboard and module breadcrumbs", () => {
    expect(getBreadcrumbs("/dashboard")).toEqual([{ label: "Dashboard" }])
    expect(getBreadcrumbs("/users")).toEqual([
      { label: "Manage" },
      { label: "Users" },
    ])
    expect(getBreadcrumbs("/users/new")).toEqual([
      { label: "Manage" },
      { label: "Users" },
      { label: "Create user" },
    ])
    expect(getBreadcrumbs("/roles/new")).toEqual([
      { label: "Manage" },
      { label: "Roles" },
      { label: "Create role" },
    ])
    expect(getBreadcrumbs("/settings/general")).toEqual([
      { label: "System" },
      { label: "Settings" },
      { label: "General" },
    ])
    expect(getBreadcrumbs("/reports/rpt_0001")).toEqual([
      { label: "Analyze" },
      { label: "Reports" },
      { label: "Report details" },
    ])
    expect(getBreadcrumbs("/support/new")).toEqual([
      { label: "Operate" },
      { label: "Support" },
      { label: "Create ticket" },
    ])
    expect(getBreadcrumbs("/missing")).toEqual([])
  })

  it("filters by label, description, and group without case sensitivity", () => {
    expect(filterNavigationItems("AUDIT").map((item) => item.id)).toEqual([
      "audit-logs",
    ])
    expect(filterNavigationItems("manage").map((item) => item.id)).toEqual([
      "users",
      "roles",
    ])
    expect(filterNavigationItems("  ")).toHaveLength(NAVIGATION_ITEMS.length)
  })
})
