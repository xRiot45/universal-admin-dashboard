import type {
  Report,
  ReportColumn,
  ReportRow,
  ReportStatus,
  ReportType,
} from "@/features/reports/types/report.types"

import { fixtureId, fixtureTimestamp } from "./shared"

function rows(
  prefix: string,
  values: Array<Record<string, string | number>>
): ReportRow[] {
  return values.map((row, index) => ({
    id: `${prefix}_${index + 1}`,
    values: row,
  }))
}

function makeReport(input: {
  index: number
  title: string
  description: string
  type: ReportType
  status?: ReportStatus
  periodLabel: string
  from: string
  to: string
  summary: Report["summary"]
  columns: ReportColumn[]
  rows: ReportRow[]
  createdBy: string
}): Report {
  return {
    id: fixtureId("rpt", input.index),
    title: input.title,
    description: input.description,
    type: input.type,
    status: input.status ?? "ready",
    periodLabel: input.periodLabel,
    from: input.from,
    to: input.to,
    createdAt: fixtureTimestamp(-input.index * 720),
    createdBy: input.createdBy,
    summary: input.summary,
    columns: input.columns,
    rows: input.rows,
  }
}

export function createReportsFixture(): Report[] {
  return [
    makeReport({
      index: 1,
      title: "Revenue by month",
      description: "Monthly revenue, orders, and growth for the last year.",
      type: "revenue",
      periodLabel: "Last 12 months",
      from: "2025-12-01",
      to: "2026-11-30",
      createdBy: "usr_0001",
      columns: [
        { key: "month", label: "Month", format: "text" },
        { key: "revenue", label: "Revenue", format: "currency" },
        { key: "orders", label: "Orders", format: "number" },
        { key: "growth", label: "Growth", format: "percent" },
      ],
      rows: rows("rev", [
        { month: "Dec 2025", revenue: 48200, orders: 318, growth: 2.1 },
        { month: "Jan 2026", revenue: 50100, orders: 342, growth: 3.9 },
        { month: "Feb 2026", revenue: 49700, orders: 331, growth: -0.8 },
        { month: "Mar 2026", revenue: 52800, orders: 356, growth: 6.2 },
        { month: "Apr 2026", revenue: 54600, orders: 372, growth: 3.4 },
        { month: "May 2026", revenue: 53900, orders: 365, growth: -1.3 },
        { month: "Jun 2026", revenue: 57100, orders: 389, growth: 5.9 },
        { month: "Jul 2026", revenue: 58800, orders: 402, growth: 3.0 },
        { month: "Aug 2026", revenue: 60200, orders: 421, growth: 2.4 },
        { month: "Sep 2026", revenue: 62400, orders: 436, growth: 3.7 },
        { month: "Oct 2026", revenue: 63900, orders: 448, growth: 2.4 },
        { month: "Nov 2026", revenue: 65500, orders: 461, growth: 2.5 },
      ]),
      summary: [
        { label: "Total revenue", value: 673200, format: "currency" },
        { label: "Total orders", value: 4641, format: "number" },
        { label: "Average growth", value: 2.8, format: "percent" },
      ],
    }),
    makeReport({
      index: 2,
      title: "User growth",
      description: "New users and active accounts by month.",
      type: "users",
      periodLabel: "Last 8 months",
      from: "2026-04-01",
      to: "2026-11-30",
      createdBy: "usr_0002",
      columns: [
        { key: "month", label: "Month", format: "text" },
        { key: "users", label: "Total users", format: "number" },
        { key: "active", label: "Active", format: "number" },
        { key: "invited", label: "Invited", format: "number" },
      ],
      rows: rows("usr", [
        { month: "Apr", users: 38, active: 31, invited: 4 },
        { month: "May", users: 40, active: 33, invited: 4 },
        { month: "Jun", users: 43, active: 35, invited: 5 },
        { month: "Jul", users: 45, active: 37, invited: 5 },
        { month: "Aug", users: 47, active: 39, invited: 5 },
        { month: "Sep", users: 48, active: 40, invited: 5 },
        { month: "Oct", users: 50, active: 42, invited: 4 },
        { month: "Nov", users: 50, active: 41, invited: 3 },
      ]),
      summary: [
        { label: "Workspace users", value: 50, format: "number" },
        { label: "Active users", value: 41, format: "number" },
        { label: "Growth", value: 31.6, format: "percent" },
      ],
    }),
    makeReport({
      index: 3,
      title: "Role permission audit",
      description: "Role keys, assigned users, and permission coverage.",
      type: "roles",
      periodLabel: "Current snapshot",
      from: "2026-12-01",
      to: "2026-12-10",
      createdBy: "usr_0001",
      columns: [
        { key: "role", label: "Role", format: "text" },
        { key: "key", label: "Key", format: "text" },
        { key: "users", label: "Users", format: "number" },
        { key: "permissions", label: "Permissions", format: "number" },
      ],
      rows: rows("role", [
        {
          role: "Super Admin",
          key: "super_admin",
          users: 9,
          permissions: 25,
        },
        { role: "Admin", key: "admin", users: 9, permissions: 24 },
        { role: "Manager", key: "manager", users: 8, permissions: 14 },
        { role: "Staff", key: "staff", users: 8, permissions: 10 },
        { role: "Viewer", key: "viewer", users: 8, permissions: 10 },
        { role: "Auditor", key: "auditor", users: 8, permissions: 5 },
      ]),
      summary: [
        { label: "Roles", value: 6, format: "number" },
        { label: "Permissions", value: 25, format: "number" },
        { label: "Assigned users", value: 50, format: "number" },
      ],
    }),
    makeReport({
      index: 4,
      title: "Notification delivery",
      description: "Notification volume and read state by category.",
      type: "activity",
      periodLabel: "Last 30 days",
      from: "2026-11-10",
      to: "2026-12-10",
      createdBy: "usr_0002",
      columns: [
        { key: "category", label: "Category", format: "text" },
        { key: "sent", label: "Sent", format: "number" },
        { key: "read", label: "Read", format: "number" },
        { key: "unread", label: "Unread", format: "number" },
      ],
      rows: rows("ntf", [
        { category: "System", sent: 8, read: 5, unread: 3 },
        { category: "Account", sent: 7, read: 4, unread: 3 },
        { category: "Billing", sent: 6, read: 4, unread: 2 },
        { category: "Security", sent: 5, read: 3, unread: 2 },
        { category: "Support", sent: 4, read: 2, unread: 2 },
      ]),
      summary: [
        { label: "Notifications", value: 30, format: "number" },
        { label: "Read", value: 18, format: "number" },
        { label: "Read rate", value: 60, format: "percent" },
      ],
    }),
    makeReport({
      index: 5,
      title: "File storage usage",
      description: "Metadata size by folder. No binary content is stored.",
      type: "files",
      periodLabel: "Current snapshot",
      from: "2026-12-01",
      to: "2026-12-10",
      createdBy: "usr_0004",
      columns: [
        { key: "folder", label: "Folder", format: "text" },
        { key: "files", label: "Files", format: "number" },
        { key: "size", label: "Size", format: "number" },
      ],
      rows: rows("file", [
        { folder: "Documents", files: 4, size: 2260000 },
        { folder: "Contracts", files: 2, size: 2142000 },
        { folder: "Policies", files: 2, size: 22600 },
        { folder: "Finance", files: 1, size: 4600 },
        { folder: "Invoices", files: 2, size: 638000 },
        { folder: "Statements", files: 1, size: 21600 },
        { folder: "Images", files: 3, size: 4164800 },
      ]),
      summary: [
        { label: "Files", value: 18, format: "number" },
        { label: "Total size", value: 12520000, format: "number" },
        { label: "Previewable", value: 12, format: "number" },
      ],
    }),
    makeReport({
      index: 6,
      title: "Billing invoice register",
      description: "Invoice numbers, status, and amount snapshot.",
      type: "billing",
      periodLabel: "Last 8 invoices",
      from: "2026-05-01",
      to: "2026-12-01",
      createdBy: "usr_0003",
      columns: [
        { key: "number", label: "Invoice", format: "text" },
        { key: "issued", label: "Issued", format: "date" },
        { key: "status", label: "Status", format: "status" },
        { key: "amount", label: "Amount", format: "currency" },
      ],
      rows: rows("inv", [
        {
          number: "INV-2026-0008",
          issued: "2026-12-01",
          status: "open",
          amount: 139,
        },
        {
          number: "INV-2026-0007",
          issued: "2026-11-01",
          status: "paid",
          amount: 139,
        },
        {
          number: "INV-2026-0006",
          issued: "2026-10-01",
          status: "paid",
          amount: 139,
        },
        {
          number: "INV-2026-0005",
          issued: "2026-09-01",
          status: "paid",
          amount: 139,
        },
        {
          number: "INV-2026-0004",
          issued: "2026-08-01",
          status: "paid",
          amount: 139,
        },
        {
          number: "INV-2026-0003",
          issued: "2026-07-01",
          status: "paid",
          amount: 139,
        },
        {
          number: "INV-2026-0002",
          issued: "2026-06-01",
          status: "past_due",
          amount: 139,
        },
        {
          number: "INV-2026-0001",
          issued: "2026-05-01",
          status: "paid",
          amount: 139,
        },
      ]),
      summary: [
        { label: "Invoices", value: 8, format: "number" },
        { label: "Paid", value: 6, format: "number" },
        { label: "Open balance", value: 278, format: "currency" },
      ],
    }),
    makeReport({
      index: 7,
      title: "Support SLA",
      description: "Ticket resolution snapshot by priority.",
      type: "support",
      periodLabel: "Last 30 days",
      from: "2026-11-10",
      to: "2026-12-10",
      createdBy: "usr_0003",
      columns: [
        { key: "priority", label: "Priority", format: "text" },
        { key: "tickets", label: "Tickets", format: "number" },
        { key: "resolved", label: "Resolved", format: "number" },
        { key: "avgHours", label: "Avg hours", format: "number" },
      ],
      rows: rows("sla", [
        { priority: "Urgent", tickets: 1, resolved: 0, avgHours: 2.4 },
        { priority: "High", tickets: 3, resolved: 1, avgHours: 5.8 },
        { priority: "Normal", tickets: 5, resolved: 2, avgHours: 11.2 },
        { priority: "Low", tickets: 3, resolved: 2, avgHours: 18.4 },
      ]),
      summary: [
        { label: "Tickets", value: 12, format: "number" },
        { label: "Resolved", value: 5, format: "number" },
        { label: "Resolution rate", value: 41.7, format: "percent" },
      ],
    }),
    makeReport({
      index: 8,
      title: "Workspace activity",
      description: "Audit event counts by action group.",
      type: "audit",
      status: "archived",
      periodLabel: "Last 30 days",
      from: "2026-11-10",
      to: "2026-12-10",
      createdBy: "usr_0001",
      columns: [
        { key: "action", label: "Action", format: "text" },
        { key: "events", label: "Events", format: "number" },
        { key: "actors", label: "Actors", format: "number" },
      ],
      rows: rows("audit", [
        { action: "User changes", events: 18, actors: 7 },
        { action: "Role changes", events: 9, actors: 4 },
        { action: "Settings changes", events: 6, actors: 3 },
        { action: "File uploads", events: 8, actors: 5 },
        { action: "Support replies", events: 7, actors: 4 },
        { action: "Notification reads", events: 10, actors: 6 },
        { action: "Billing views", events: 4, actors: 3 },
        { action: "Other", events: 4, actors: 2 },
      ]),
      summary: [
        { label: "Events", value: 66, format: "number" },
        { label: "Actors", value: 12, format: "number" },
        { label: "Action groups", value: 8, format: "number" },
      ],
    }),
  ]
}
