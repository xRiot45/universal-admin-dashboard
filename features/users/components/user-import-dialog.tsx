"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  DownloadIcon,
  FileUpIcon,
  LoaderCircleIcon,
  UploadIcon,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useServices } from "@/composition/use-services"
import { useAuth } from "@/features/auth"
import { emitNotificationsChanged } from "@/features/notifications"
import { useRoleOptions } from "@/features/roles"
import {
  USER_IMPORT_MAX_BYTES,
  USER_IMPORT_MAX_ROWS,
  getUserImportTemplate,
  parseUserImport,
  type UserImportRow,
} from "@/features/users/utils/user-import"
import { downloadCsv } from "@/lib/utils/csv"
import { fetchAllPages } from "@/lib/utils/fetch-all-pages"
import { isAppError } from "@/lib/types/errors"

interface UserImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImported: () => void
}

interface ImportFailure {
  line: number
  message: string
}

function resetRows(rows: UserImportRow[]): UserImportRow[] {
  return rows.map((row) => ({
    ...row,
    errors: [...row.errors],
  }))
}

export function UserImportDialog({
  open,
  onOpenChange,
  onImported,
}: UserImportDialogProps) {
  const services = useServices()
  const { user } = useAuth()
  const { roles, isLoading: rolesLoading, error: rolesError } = useRoleOptions()
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [rows, setRows] = React.useState<UserImportRow[]>([])
  const [fileErrors, setFileErrors] = React.useState<string[]>([])
  const [isReading, setIsReading] = React.useState(false)
  const [isImporting, setIsImporting] = React.useState(false)
  const [progress, setProgress] = React.useState({ done: 0, total: 0 })
  const [importFailures, setImportFailures] = React.useState<ImportFailure[]>(
    []
  )
  const [fileName, setFileName] = React.useState<string | null>(null)

  const validRows = rows.filter((row) => row.input)
  const importedCount = rows.filter((row) => row.imported).length
  const invalidCount = rows.length - validRows.length - importedCount
  const hasPreview = rows.length > 0 || fileErrors.length > 0

  function reset() {
    setRows([])
    setFileErrors([])
    setImportFailures([])
    setProgress({ done: 0, total: 0 })
    setFileName(null)
    if (inputRef.current) {
      inputRef.current.value = ""
    }
  }

  function handleOpenChange(next: boolean) {
    if (!next && isImporting) {
      return
    }

    onOpenChange(next)

    if (!next) {
      reset()
    }
  }

  async function readFile(file: File) {
    setFileErrors([])
    setImportFailures([])
    setRows([])
    setFileName(file.name)

    const extension = file.name.split(".").pop()?.toLowerCase()
    const mime = file.type.toLowerCase()
    const mimeAllowed =
      mime === "text/csv" ||
      mime === "text/plain" ||
      mime === "application/vnd.ms-excel"

    if (extension !== "csv" && !mimeAllowed) {
      setFileErrors(["Choose a CSV file."])
      return
    }

    if (file.size > USER_IMPORT_MAX_BYTES) {
      setFileErrors(["The CSV file must be 1 MB or smaller."])
      return
    }

    setIsReading(true)

    try {
      const [text, existing] = await Promise.all([
        file.text(),
        fetchAllPages((pagination) =>
          services.users.list({}, pagination, [{ id: "name", desc: false }])
        ),
      ])
      const existingEmails = new Set(
        existing.map((entry) => entry.email.toLowerCase())
      )
      const result = parseUserImport(text, roles, existingEmails)

      setRows(result.rows)
      setFileErrors(result.fileErrors)
    } catch (cause) {
      setFileErrors([
        isAppError(cause) ? cause.message : "The CSV file could not be read.",
      ])
    } finally {
      setIsReading(false)
    }
  }

  async function importUsers() {
    if (!user || validRows.length === 0) {
      return
    }

    setIsImporting(true)
    setImportFailures([])
    setProgress({ done: 0, total: validRows.length })
    const invalidBefore = rows.filter((row) => !row.input).length

    const failures: ImportFailure[] = []
    const importedLines = new Set<number>()
    let created = 0

    for (const [index, row] of validRows.entries()) {
      if (!row.input) {
        continue
      }

      try {
        await services.users.create(row.input, { actorId: user.id })
        importedLines.add(row.line)
        created += 1
      } catch (cause) {
        failures.push({
          line: row.line,
          message: isAppError(cause)
            ? cause.message
            : "This row could not be imported.",
        })
      }

      setProgress({ done: index + 1, total: validRows.length })
    }

    setIsImporting(false)
    setImportFailures(failures)

    if (created > 0) {
      emitNotificationsChanged()
      onImported()
    }

    if (failures.length === 0 && invalidBefore === 0) {
      toast.success(
        `${created} ${created === 1 ? "user" : "users"} imported successfully.`
      )
      handleOpenChange(false)
      return
    }

    setRows((current) =>
      resetRows(
        current.map((row) => {
          if (failures.some((failure) => failure.line === row.line)) {
            return { ...row, input: undefined }
          }

          if (importedLines.has(row.line)) {
            return { ...row, input: undefined, imported: true }
          }

          return row
        })
      )
    )

    if (failures.length === 0) {
      toast.success(
        `${created} imported. ${invalidBefore} ${invalidBefore === 1 ? "row still needs" : "rows still need"} attention.`
      )
      return
    }

    toast.warning(
      `${created} imported, ${failures.length} failed. Review the rows and try again.`
    )
  }

  function downloadTemplate() {
    downloadCsv("user-import-template", getUserImportTemplate())
    toast.success("CSV template downloaded.")
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Import users</DialogTitle>
          <DialogDescription>
            Upload a CSV with name, email, and role. Rows that pass validation
            are created immediately.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-muted/25 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium">CSV file</p>
                <p className="text-xs leading-5 text-muted-foreground">
                  Header:{" "}
                  <code className="rounded bg-background px-1 py-0.5 text-[11px]">
                    name,email,role,status
                  </code>
                  . Role accepts a role name or key. Status defaults to active.
                </p>
                <p className="text-xs text-muted-foreground">
                  Limit {USER_IMPORT_MAX_ROWS} rows and 1 MB per file.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-9 shrink-0"
                onClick={downloadTemplate}
              >
                <DownloadIcon aria-hidden="true" />
                Template
              </Button>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <input
                ref={inputRef}
                type="file"
                accept=".csv,text/csv,text/plain"
                aria-label="Choose a CSV file"
                className="sr-only"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  event.target.value = ""

                  if (file) {
                    void readFile(file)
                  }
                }}
              />
              <Button
                type="button"
                variant="secondary"
                className="h-11 gap-2"
                disabled={
                  isReading ||
                  isImporting ||
                  rolesLoading ||
                  Boolean(rolesError)
                }
                onClick={() => inputRef.current?.click()}
              >
                {isReading ? (
                  <LoaderCircleIcon
                    aria-hidden="true"
                    className="animate-spin"
                  />
                ) : (
                  <FileUpIcon aria-hidden="true" />
                )}
                {isReading ? "Reading file…" : "Choose CSV file"}
              </Button>
              {fileName ? (
                <p className="min-w-0 truncate text-xs text-muted-foreground">
                  {fileName}
                </p>
              ) : null}
            </div>
          </div>

          {rolesError ? (
            <p className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
              <AlertTriangleIcon
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0"
              />
              Roles could not be loaded. Close the dialog and try again.
            </p>
          ) : null}

          {fileErrors.length > 0 ? (
            <div
              role="alert"
              className="space-y-1 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive"
            >
              {fileErrors.map((error) => (
                <p key={error}>{error}</p>
              ))}
            </div>
          ) : null}

          {hasPreview && rows.length > 0 ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-success/10 px-2 py-1 text-xs font-medium text-success">
                  <CheckCircle2Icon aria-hidden="true" className="size-3.5" />
                  {validRows.length} ready
                </span>
                {importedCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                    <CheckCircle2Icon aria-hidden="true" className="size-3.5" />
                    {importedCount} imported
                  </span>
                ) : null}
                {invalidCount > 0 ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-warning/10 px-2 py-1 text-xs font-medium text-warning">
                    <AlertTriangleIcon
                      aria-hidden="true"
                      className="size-3.5"
                    />
                    {invalidCount} need attention
                  </span>
                ) : null}
                <span
                  className="text-xs text-muted-foreground"
                  aria-live="polite"
                >
                  {isImporting
                    ? `Importing ${progress.done} of ${progress.total}`
                    : `${rows.length} rows parsed`}
                </span>
              </div>

              <div className="max-h-64 overflow-auto rounded-md border border-border">
                <table className="w-full text-left text-xs">
                  <caption className="sr-only">User import preview</caption>
                  <thead className="sticky top-0 bg-muted/80 text-muted-foreground backdrop-blur-sm">
                    <tr>
                      <th className="px-2.5 py-2 font-medium">Line</th>
                      <th className="px-2.5 py-2 font-medium">Name</th>
                      <th className="px-2.5 py-2 font-medium">Email</th>
                      <th className="px-2.5 py-2 font-medium">Role</th>
                      <th className="px-2.5 py-2 font-medium">Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr
                        key={row.line}
                        className="border-t border-border/60 align-top"
                      >
                        <td className="px-2.5 py-2 text-muted-foreground tabular-nums">
                          {row.line}
                        </td>
                        <td className="max-w-40 px-2.5 py-2">
                          <span className="block truncate font-medium">
                            {row.name || "Missing name"}
                          </span>
                          <span className="text-muted-foreground">
                            {row.status}
                          </span>
                        </td>
                        <td className="max-w-48 px-2.5 py-2">
                          <span className="block truncate">
                            {row.email || "Missing email"}
                          </span>
                        </td>
                        <td className="max-w-32 px-2.5 py-2">
                          <span className="block truncate">
                            {row.role || "Missing role"}
                          </span>
                        </td>
                        <td className="px-2.5 py-2">
                          {row.imported ? (
                            <span className="inline-flex items-center gap-1 text-muted-foreground">
                              <CheckCircle2Icon
                                aria-hidden="true"
                                className="size-3"
                              />
                              Imported
                            </span>
                          ) : row.input ? (
                            <span className="inline-flex items-center gap-1 text-success">
                              <CheckCircle2Icon
                                aria-hidden="true"
                                className="size-3"
                              />
                              Ready
                            </span>
                          ) : (
                            <ul className="max-w-56 space-y-0.5 text-destructive">
                              {row.errors.map((error) => (
                                <li key={error}>{error}</li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {importFailures.length > 0 ? (
                <div
                  role="alert"
                  className="rounded-md border border-warning/30 bg-warning/5 p-3 text-xs text-warning"
                >
                  <p className="font-medium">Rows that failed during import</p>
                  <ul className="mt-1 space-y-0.5">
                    {importFailures.map((failure) => (
                      <li key={`${failure.line}-${failure.message}`}>
                        Line {failure.line}: {failure.message}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            className="h-11"
            disabled={isImporting}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            className="h-11 gap-1.5"
            disabled={validRows.length === 0 || isReading || isImporting}
            onClick={importUsers}
          >
            {isImporting ? (
              <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
            ) : (
              <UploadIcon aria-hidden="true" />
            )}
            {isImporting
              ? `Importing ${progress.done}/${progress.total}`
              : `Import ${validRows.length} ${validRows.length === 1 ? "user" : "users"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
