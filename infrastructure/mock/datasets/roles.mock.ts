import {
  PERMISSIONS,
  type Permission,
  type Role,
} from "@/features/roles/types/role.types"

import { fixtureId, fixtureTimestamp } from "./shared"

const ALL = [...PERMISSIONS]

function without(...excluded: Permission[]): Permission[] {
  return ALL.filter((permission) => !excluded.includes(permission))
}

export function createRolesFixture(): Role[] {
  return [
    {
      id: fixtureId("role", 1),
      key: "super_admin",
      name: "Super Admin",
      description: "Full access to every workspace module.",
      permissions: ALL,
      createdAt: fixtureTimestamp(-60 * 24 * 90),
      updatedAt: fixtureTimestamp(-60 * 24 * 3),
    },
    {
      id: fixtureId("role", 2),
      key: "admin",
      name: "Admin",
      description: "Day-to-day administration without role deletion.",
      permissions: without("roles.delete"),
      createdAt: fixtureTimestamp(-60 * 24 * 80),
      updatedAt: fixtureTimestamp(-60 * 24 * 4),
    },
    {
      id: fixtureId("role", 3),
      key: "manager",
      name: "Manager",
      description: "Team, reporting, and operational oversight.",
      permissions: [
        "dashboard.read",
        "users.read",
        "users.update",
        "roles.read",
        "analytics.read",
        "reports.read",
        "reports.export",
        "files.read",
        "notifications.read",
        "notifications.update",
        "support.read",
        "support.create",
        "support.update",
        "settings.read",
      ],
      createdAt: fixtureTimestamp(-60 * 24 * 70),
      updatedAt: fixtureTimestamp(-60 * 24 * 5),
    },
    {
      id: fixtureId("role", 4),
      key: "staff",
      name: "Staff",
      description: "Operational access to files and support.",
      permissions: [
        "dashboard.read",
        "users.read",
        "files.read",
        "files.upload",
        "notifications.read",
        "notifications.update",
        "support.read",
        "support.create",
        "support.update",
        "settings.read",
      ],
      createdAt: fixtureTimestamp(-60 * 24 * 60),
      updatedAt: fixtureTimestamp(-60 * 24 * 6),
    },
    {
      id: fixtureId("role", 5),
      key: "viewer",
      name: "Viewer",
      description: "Read-only access across the workspace.",
      permissions: [
        "dashboard.read",
        "users.read",
        "analytics.read",
        "reports.read",
        "files.read",
        "billing.read",
        "audit_logs.read",
        "support.read",
        "notifications.read",
        "settings.read",
      ],
      createdAt: fixtureTimestamp(-60 * 24 * 50),
      updatedAt: fixtureTimestamp(-60 * 24 * 7),
    },
    {
      id: fixtureId("role", 6),
      key: "auditor",
      name: "Auditor",
      description: "Read-only access for audit and compliance review.",
      permissions: [
        "dashboard.read",
        "users.read",
        "reports.read",
        "audit_logs.read",
        "settings.read",
      ],
      createdAt: fixtureTimestamp(-60 * 24 * 40),
      updatedAt: fixtureTimestamp(-60 * 24 * 8),
    },
  ]
}
