"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import type { RowSelectionState } from "@tanstack/react-table"
import { FileUpIcon, SearchIcon, UserPlusIcon, UsersIcon } from "lucide-react"

import { DataTable } from "@/components/data-table/data-table"
import { DataTableColumnMenu } from "@/components/data-table/data-table-column-menu"
import { DataTableExportButton } from "@/components/data-table/data-table-export-button"
import {
  getColumnId,
  useDataTableLayout,
} from "@/components/data-table/use-data-table-layout"
import { UserAvatar } from "@/components/data-display/user-avatar"
import { EmptyState } from "@/components/feedback/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import { usePermissions } from "@/features/auth"
import { useRoleOptions, type Role } from "@/features/roles"
import { UserBulkActions } from "@/features/users/components/user-bulk-actions"
import { UserImportDialog } from "@/features/users/components/user-import-dialog"
import { UserRowActions } from "@/features/users/components/user-row-actions"
import { createUserColumns } from "@/features/users/components/user-table"
import { UserStatusBadge } from "@/features/users/components/user-status-badge"
import { UserToolbar } from "@/features/users/components/user-toolbar"
import { useUsers } from "@/features/users/hooks/use-users"
import { getUserRowLabel } from "@/features/users/utils/user-table"
import type { User } from "@/features/users"
import { formatDate } from "@/lib/utils/date"

export function UserManagement() {
  const searchParams = useSearchParams()
  const roleParam = searchParams.get("roleId") ?? undefined
  const users = useUsers({ initialRoleId: roleParam })
  const { roles } = useRoleOptions()
  const { can } = usePermissions()
  const { search, statuses, roleIds, page, sort } = users.query
  const [importOpen, setImportOpen] = React.useState(false)
  const queryKey = React.useMemo(
    () => JSON.stringify({ search, statuses, roleIds, page, sort }),
    [search, statuses, roleIds, page, sort]
  )
  const [selectionState, setSelectionState] = React.useState<{
    key: string
    value: RowSelectionState
  }>({ key: queryKey, value: {} })
  const selection = React.useMemo(
    () => (selectionState.key === queryKey ? selectionState.value : {}),
    [selectionState, queryKey]
  )
  const setSelection = React.useCallback(
    (value: RowSelectionState) => {
      setSelectionState({ key: queryKey, value })
    },
    [queryKey]
  )
  const canCreate = can("users.create")
  const canUpdate = can("users.update")

  const selectedIds = React.useMemo(
    () => Object.keys(selection).filter((id) => selection[id]),
    [selection]
  )

  React.useEffect(() => {
    if (roleParam) {
      users.setRoleIds([roleParam])
    }
    // Only react to a new role query param from role-detail links.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleParam])

  const columns = React.useMemo(
    () => createUserColumns(roles, users.refresh),
    [roles, users.refresh]
  )
  const layout = useDataTableLayout({
    tableId: "users",
    columns,
  })
  const visibleColumnIds = React.useMemo(
    () =>
      layout.visibleColumns
        .map((column) => getColumnId(column))
        .filter((id): id is string => Boolean(id)),
    [layout.visibleColumns]
  )

  const hasFilters = Boolean(search || statuses.length || roleIds.length)
  const noResults = (
    <EmptyState
      icon={SearchIcon}
      title="No users match these filters"
      description="Try a different search, role, or status. Clearing the filters restores the full directory."
      action={
        <Button variant="outline" onClick={users.clearFilters}>
          Clear filters
        </Button>
      }
      className="border-0 bg-transparent py-6"
    />
  )
  const empty = (
    <EmptyState
      icon={UsersIcon}
      title="No users in this workspace"
      description="Create the first account to start assigning roles and permissions."
      action={
        canCreate ? (
          <Link
            href="/users/new"
            className={buttonVariants({ variant: "default" })}
          >
            <UserPlusIcon aria-hidden="true" />
            Create user
          </Link>
        ) : null
      }
      className="border-0 bg-transparent py-6"
    />
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage the people in this workspace, their role assignment, and account status."
        actions={
          canCreate ? (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 sm:h-[var(--control-height)]"
                onClick={() => setImportOpen(true)}
              >
                <FileUpIcon aria-hidden="true" />
                Import CSV
              </Button>
              <Link
                href="/users/new"
                className={buttonVariants({
                  className: "h-11 sm:h-[var(--control-height)]",
                })}
              >
                <UserPlusIcon aria-hidden="true" />
                Create user
              </Link>
            </div>
          ) : undefined
        }
      />

      <DataTable
        ariaLabel="Workspace users"
        columns={columns}
        data={users.data}
        rowCount={users.total}
        pagination={users.pagination}
        sorting={sort.map((entry) => ({ id: entry.id, desc: entry.desc }))}
        rowSelection={canUpdate ? selection : undefined}
        isLoading={users.isLoading}
        error={users.error?.message}
        onRetry={users.refresh}
        getRowId={(user) => user.id}
        rowLabel={getUserRowLabel}
        isFiltered={hasFilters}
        enableMultiSort
        columnVisibility={layout.columnVisibility}
        columnOrder={layout.columnOrder}
        columnSizing={layout.columnSizing}
        onColumnVisibilityChange={layout.setColumnVisibility}
        onColumnOrderChange={layout.setColumnOrder}
        onColumnSizingChange={layout.setColumnSizing}
        toolbar={
          <UserToolbar
            search={search}
            statuses={statuses}
            roleIds={roleIds}
            roles={roles}
            total={users.total}
            onSearchChange={users.setSearch}
            onStatusesChange={users.setStatuses}
            onRoleIdsChange={users.setRoleIds}
            onClearFilters={users.clearFilters}
            columnMenu={
              <DataTableColumnMenu
                columns={columns}
                layout={layout}
                onClearSorting={() => users.setSort([])}
                disabled={users.isLoading}
              />
            }
            exportButton={
              <DataTableExportButton
                filename="users"
                columns={columns}
                visibleColumnIds={visibleColumnIds}
                loadRows={users.loadAllRows}
                disabled={
                  users.total === 0 || users.isLoading || Boolean(users.error)
                }
              />
            }
          />
        }
        bulkActions={
          canUpdate ? (
            <UserBulkActions
              selectedIds={selectedIds}
              onComplete={() => {
                setSelection({})
                users.refresh()
              }}
            />
          ) : null
        }
        noResultsState={noResults}
        emptyState={empty}
        mobileRow={(user) => (
          <UserMobileRow user={user} roles={roles} onDeleted={users.refresh} />
        )}
        onPaginationChange={(pagination) =>
          users.setPage(pagination.pageIndex + 1)
        }
        onSortingChange={users.setSort}
        onRowSelectionChange={canUpdate ? setSelection : undefined}
      />

      <UserImportDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        onImported={() => {
          setSelection({})
          users.refresh()
        }}
      />
    </div>
  )
}

function UserMobileRow({
  user,
  roles,
  onDeleted,
}: {
  user: User
  roles: Role[]
  onDeleted: () => void
}) {
  const role = roles.find((entry) => entry.id === user.roleId)

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <UserAvatar
          name={user.name}
          src={user.avatar}
          size="sm"
          className="mt-0.5"
        />
        <div className="min-w-0">
          <Link
            href={`/users/${user.id}`}
            className="block truncate text-sm font-medium underline-offset-2 hover:underline"
          >
            {user.name}
          </Link>
          <span className="block truncate text-xs text-muted-foreground">
            {user.email}
          </span>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <UserStatusBadge status={user.status} />
            <span className="text-[10px] text-muted-foreground">
              {role?.name ?? "Unknown role"}
            </span>
            <span className="text-[10px] text-muted-foreground">
              Joined {formatDate(user.createdAt)}
            </span>
          </div>
        </div>
      </div>
      <UserMobileActions user={user} onDeleted={onDeleted} />
    </div>
  )
}

function UserMobileActions({
  user,
  onDeleted,
}: {
  user: User
  onDeleted: () => void
}) {
  return <UserRowActions user={user} onDeleted={onDeleted} />
}
