"use client"

import Link from "next/link"
import { PlusIcon, SearchIcon, ShieldIcon } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import { usePermissions } from "@/features/auth"
import { RoleKeyBadge } from "@/features/roles/components/role-permission-badge"
import { RoleRowActions } from "@/features/roles/components/role-row-actions"
import { RoleToolbar } from "@/features/roles/components/role-toolbar"
import { createRoleColumns } from "@/features/roles/components/role-table"
import { useRoles } from "@/features/roles/hooks/use-roles"
import {
  getRoleRowId,
  getRoleRowLabel,
  toRoleSortingState,
} from "@/features/roles/utils/role-table"
import type { RoleListRow } from "@/features/roles"

export function RoleManagement() {
  const roles = useRoles()
  const { can } = usePermissions()
  const canCreate = can("roles.create")
  const hasFilters = Boolean(roles.query.search || roles.query.permission)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles"
        description="Define what each role can see and do. Permission changes reach signed-in users on their next sign-in."
        actions={
          canCreate ? (
            <Link
              href="/roles/new"
              className={buttonVariants({
                className: "h-11 sm:h-[var(--control-height)]",
              })}
            >
              <PlusIcon aria-hidden="true" />
              Create role
            </Link>
          ) : undefined
        }
      />

      <DataTable
        ariaLabel="Workspace roles"
        columns={createRoleColumns(roles.refresh)}
        data={roles.data}
        rowCount={roles.total}
        pagination={roles.pagination}
        sorting={toRoleSortingState(roles.query.sort)}
        isLoading={roles.isLoading}
        error={roles.error?.message}
        onRetry={roles.refresh}
        getRowId={(row) => getRoleRowId(row.role)}
        rowLabel={(row) => getRoleRowLabel(row.role)}
        isFiltered={hasFilters}
        toolbar={
          <RoleToolbar
            search={roles.query.search}
            permission={roles.query.permission}
            total={roles.total}
            onSearchChange={roles.setSearch}
            onPermissionChange={roles.setPermission}
            onClearFilters={roles.clearFilters}
          />
        }
        emptyState={
          <EmptyState
            icon={ShieldIcon}
            title="No roles defined"
            description="Create a role to group permissions and assign it to users."
            action={
              canCreate ? (
                <Link
                  href="/roles/new"
                  className={buttonVariants({ variant: "default" })}
                >
                  Create role
                </Link>
              ) : null
            }
            className="border-0 bg-transparent py-6"
          />
        }
        noResultsState={
          <EmptyState
            icon={SearchIcon}
            title="No roles match these filters"
            description="Try a different role search or permission filter."
            action={
              <Button variant="outline" onClick={roles.clearFilters}>
                Clear filters
              </Button>
            }
            className="border-0 bg-transparent py-6"
          />
        }
        mobileRow={(row) => (
          <RoleMobileRow row={row} onDeleted={roles.refresh} />
        )}
        onPaginationChange={(pagination) =>
          roles.setPage(pagination.pageIndex + 1)
        }
        onSortingChange={roles.setSort}
      />
    </div>
  )
}

function RoleMobileRow({
  row,
  onDeleted,
}: {
  row: RoleListRow
  onDeleted: () => void
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/roles/${row.role.id}`}
            className="block truncate text-sm font-medium underline-offset-2 hover:underline"
          >
            {row.role.name}
          </Link>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
            {row.role.description || "No description"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <RoleKeyBadge role={row.role} />
          <RoleRowActions row={row} onDeleted={onDeleted} />
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground">
        {row.userCount} {row.userCount === 1 ? "user" : "users"} ·{" "}
        {row.role.permissions.length} permissions
      </p>
    </div>
  )
}
