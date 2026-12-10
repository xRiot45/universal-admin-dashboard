# Phase 8 - Advanced Modules Technical Specification

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Phase 8 Advanced Modules Technical Specification                                                                                                                                                                                                    |
| Produk              | Universal Admin Dashboard                                                                                                                                                                                                                           |
| Versi dokumen       | 1.0.0                                                                                                                                                                                                                                               |
| Versi produk        | 0.0.1                                                                                                                                                                                                                                               |
| Status              | Implemented - Verified                                                                                                                                                                                                                              |
| Bahasa              | Indonesia                                                                                                                                                                                                                                           |
| Terakhir diperbarui | 2026-12-10                                                                                                                                                                                                                                          |
| Phase               | 8 - Advanced Modules                                                                                                                                                                                                                                |
| Dokumen terkait     | [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [DESIGN.md](../DESIGN.md), [COMPONENTS.md](../COMPONENTS.md), [DEVELOPMENT.md](../DEVELOPMENT.md), [phase-7-core-modules.md](./phase-7-core-modules.md) |

Dokumen ini adalah spesifikasi teknis Phase 8. Implementasi tidak boleh menyimpang tanpa memperbarui spec ini dan dokumen terkait.

## Daftar Isi

1. Decision Log
2. Scope & Non-Goals
3. Baseline Codebase
4. Architecture Overview
5. Shared Foundations
6. Permissions & Role Changes
7. Analytics Module
8. Reports Module
9. Files Module
10. Billing Module
11. Audit Logs Module
12. Support Module
13. Mock Data & Persistence
14. Routes, Navigation & Guards
15. State, Feedback & QA States
16. Visual, Responsive & Accessibility
17. File Plan
18. Testing
19. Implementation Order
20. Verification & Acceptance
21. Documentation Updates
22. Risks & Trade-offs
23. Review Notes
24. Implementation Notes

---

## 1. Decision Log

| Topik                   | Keputusan                                                                 |
| ----------------------- | ------------------------------------------------------------------------- |
| Scope PRD               | Seluruh surface UI Phase 8 dari PRD                                       |
| Write scope             | Support write nyata; billing simulasi; files metadata write               |
| Data architecture       | Hybrid: fixture read-only + MockDatabase untuk files/support              |
| Analytics               | Preset-aware read model; preset Analytics terpisah dari Dashboard         |
| Analytics range         | 7/14/30/90 hari; comparison period                                        |
| Reports                 | 8 report fixture; CSV nyata; PDF interface disabled                       |
| PDF                     | Tidak menambah dependency PDF; tombol disabled dengan label coming soon   |
| Files                   | Nested folder tree; upload metadata; preview sesi; binary tidak dipersist |
| File limits             | Maksimal 5 MB; allowlist image/PDF/text/CSV/Markdown                      |
| File detail             | Sheet/drawer, bukan route detail                                          |
| Audit detail            | Sheet/drawer, bukan route detail                                          |
| Billing                 | Read-only; plan change dan payment method hanya dialog simulasi           |
| Support write           | Create ticket, reply, status change, feedback                             |
| Support permissions     | Tambah `support.create` dan `support.update`                              |
| Support role assignment | Super Admin, Admin, Manager, Staff write; Viewer read-only                |
| Support create route    | `/support/new` full page                                                  |
| Support visibility      | Semua `support.read` melihat seluruh workspace ticket                     |
| Audit mutations         | File dan support write menulis audit log                                  |
| Actor notification      | Tidak ada actor receipt notification untuk mutation Phase 8               |
| Audit IP                | Mock IP ditambahkan ke audit log                                          |
| Currency                | USD, locale `en-US`, tanggal konsisten format aplikasi                    |
| New dependency          | Tidak ada                                                                 |
| DataTable               | Reuse fondasi Phase 7; Phase 9 hanya memperluas                           |
| Form                    | Reuse React Hook Form + Zod Phase 7                                       |
| Testing                 | Vitest unit/integration + browser QA; RTL/E2E tetap Phase 11              |

### 1.1. Penyelesaian Konflik Keputusan

- Pilihan "Seluruh PRD" dimaknai sebagai seluruh surface UI PRD, bukan pembayaran nyata.
- Billing tetap read-only karena tidak ada permission `billing.update` dan tidak ada payment nyata.
- Support menulis ke mock data karena mendapat dua permission baru.
- File upload/delete menulis metadata dan audit; isi binary tidak disimpan.
- PDF export tetap interface jujur, bukan file PDF nyata.

---

## 2. Scope & Non-Goals

### 2.1. Scope

- Analytics preset-aware dengan 6 preset, 4 range, comparison, KPI, trend, bar, donut, dan breakdown table.
- Reports listing, filter, sort, pagination, detail, CSV download, dan PDF interface disabled.
- Files nested folder navigation, grid/list, search, category filter, upload metadata, session preview, detail sheet, delete, dan audit.
- Billing tabs overview/plans/invoices/payment methods, current plan, usage, invoice detail, plan comparison dialog, payment method read-only.
- Audit logs listing, filter, detail sheet, mock IP, actor lookup, metadata viewer.
- Support help center, FAQ, ticket listing, create ticket, detail, reply, status change, feedback simulation, and audit.
- Shared CSV utility, user options, folder tree, status config, query state.
- Permission catalog update dan role fixtures untuk support write.
- MockDatabase collections dan fixtures untuk files/support.
- Read-only mock repositories/fixtures untuk reports/billing.
- Analytics service yang membaca data dashboard deterministik.
- Loading, empty, no-result, error, success, confirmation, dan not-found state.
- Unit/integration tests dan browser QA.
- Dokumentasi kontrak, route, permission, dan mock data.

### 2.2. Non-Goals

- Payment nyata, checkout, invoice PDF, atau payment gateway.
- Subscription mutation, upgrade/downgrade nyata, atau billing provider.
- File binary upload ke object storage.
- Folder CRUD, rename, move, atau nested folder creation.
- PDF generation, PDF dependency, atau print stylesheet final.
- Real email, push, atau support notification.
- Support attachment upload.
- Ticket assignment mutation; assignee hanya data fixture/read-only.
- Internal notes, SLA automation, atau ticket merge.
- Real CSV import.
- Client-side/server-side advanced table Phase 9 (column visibility, resize, reorder, faceted filter).
- RTL, Playwright, atau E2E baru.
- Multi-tenant atau backend authorization nyata.

---

## 3. Baseline Codebase

| Item                | Kondisi                                                                               |
| ------------------- | ------------------------------------------------------------------------------------- |
| Phase 7             | Implemented - Verified                                                                |
| DataTable           | TanStack Table 9.3.1, server-side manual                                              |
| Forms               | RHF 7.93.0, resolvers 7.0.13, Zod 4                                                   |
| Auth                | 5 demo account, 23 permission, 6 role                                                 |
| Dashboard           | 6 preset, fixture deterministik 180 hari, Recharts                                    |
| MockDatabase        | users, roles, notifications, auditLogs                                                |
| Audit               | list/get/create; belum ada UI dan belum ada mock IP                                   |
| Routes advanced     | Placeholder `/analytics`, `/reports`, `/files`, `/billing`, `/audit-logs`, `/support` |
| Tests               | 221 unit/integration                                                                  |
| Persistence default | `memory`; localStorage opsional                                                       |

Aturan baseline:

- UI tidak mengakses fixture langsung.
- Repository/service pattern dipertahankan.
- CompositionProvider tetap di dashboard layout.
- Tidak menambah dependency baru.
- DataTable dan Form Phase 7 dipakai ulang.
- Tidak mengubah visual shell di luar halaman module.
- Chart memakai Recharts dan token warna yang ada.

---

## 4. Architecture Overview

### 4.1. Service Graph

```text
AppContainer
├── analytics: AnalyticsService
├── reports: ReportService
├── files: FileService
├── billing: BillingService
├── auditLogs: AuditLogService
└── support: SupportService
```

Dependency:

```text
AnalyticsService
└── DashboardService (read-only composition)

ReportService
└── ReportRepository (fixture read-only)

FileService
├── FileRepository (MockDatabase)
├── AuditLogRepository
└── folder tree config

BillingService
└── BillingRepository (fixture read-only)

AuditLogService
└── AuditLogRepository

SupportService
├── SupportRepository (MockDatabase)
├── UserRepository
└── AuditLogRepository
```

### 4.2. Data Source Matrix

| Domain    | Source                         | Write | MockDatabase |
| --------- | ------------------------------ | ----- | ------------ |
| Analytics | Dashboard fixture              | Tidak | Tidak        |
| Reports   | Report fixture                 | Tidak | Tidak        |
| Files     | File fixture + upload metadata | Ya    | Ya           |
| Billing   | Billing fixture                | Tidak | Tidak        |
| Audit     | AuditLog MockDatabase          | Ya    | Ya           |
| Support   | Ticket/message MockDatabase    | Ya    | Ya           |

### 4.3. Runtime Flow

```text
Page
  -> hook
  -> service
  -> repository
  -> fixture / MockDatabase

Mutation file/support
  -> service mutation
  -> MockDatabase
  -> audit log create
  -> UI refresh + toast
```

---

## 5. Shared Foundations

### 5.1. DataTable

Reuse `components/data-table/data-table.tsx`.

Phase 8 list pages:

- Reports.
- Files list view.
- Audit logs.
- Support tickets.

Rules:

- Server-side pagination/sorting/filtering manual.
- Page size 10.
- `getRowId` domain ID.
- Filter/search/sort reset page index.
- Mobile row via `mobileRow`.
- No row selection Phase 8, kecuali tidak diperlukan.
- No column visibility/resize/reorder.
- Error state dengan retry.
- Loading skeleton.
- Empty vs no-result terpisah.

### 5.2. List Query Pattern

```ts
export interface AdvancedListQuery<F> {
  search: string
  filters: F
  page: number
  pageSize: 10
  sort: SortParams[]
}
```

Setiap hook:

- `search` controlled.
- `useDeferredValue` untuk search.
- Reset page ke 1 saat search/filter/sort berubah.
- Fetch effect dengan cancellation.
- Error `AppError` dan retry.
- Refresh token setelah mutation.

### 5.3. CSV Utility

File: `lib/utils/csv.ts`.

```ts
export function escapeCsvCell(value: unknown): string
export function toCsv(
  columns: { key: string; label: string }[],
  rows: Record<string, unknown>[]
): string
export function downloadCsv(filename: string, content: string): void
```

Aturan:

- Escape quote, comma, newline.
- Prefix apostrophe untuk cell yang dimulai `=`, `+`, `-`, `@` dan bukan angka, untuk mencegah formula injection.
- UTF-8 BOM untuk Excel.
- Line ending `\r\n`.
- Download memakai Blob + anchor sementara.
- Filename disanitasi.
- Unit test escaping dan header.
- Browser-only function tidak dipanggil di server.

### 5.4. User Options

Hook baru `features/users/hooks/use-user-options.ts`.

```ts
interface UserOption {
  id: string
  name: string
  email: string
}

useUserOptions(): {
  users: UserOption[]
  userById: Map<string, UserOption>
  isLoading: boolean
  error: AppError | null
}
```

Dipakai Audit Logs (actor), Support (requester/assignee), dan Billing/Reports jika perlu.

### 5.5. Mock IP

File: `lib/utils/mock-ip.ts`.

```ts
export function getMockIpAddress(actorId: string): string
```

Aturan:

- Deterministic dari actor ID.
- Format `10.0.x.y`.
- Tidak mengklaim IP nyata.
- Fixture audit memakai helper ini.
- Mutation Phase 8 mengirim IP ke audit input.

### 5.6. Formatting

- Currency: USD, `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`.
- Date: shared `formatDate`, `formatDateTime`, `formatRelativeTime`.
- File size: `1.2 MB`, `640 KB`.
- Percent: satu desimal.
- Number: `Intl.NumberFormat("en-US")`.

### 5.7. Status Config

Semua status/priority/category memiliki:

- Type union.
- Label map.
- Badge variant map.
- Tidak hanya warna; selalu ada teks.
- Icon dekoratif `aria-hidden`.

---

## 6. Permissions & Role Changes

### 6.1. Permission Catalog

Tambah dua permission:

```ts
"support.create"
"support.update"
```

Total permission menjadi 25.

Label:

- `support.create`: Create support tickets.
- `support.update`: Reply and change ticket status.

Permission group Support:

```ts
{
  id: "support",
  label: "Support",
  permissions: ["support.read", "support.create", "support.update"]
}
```

`support.read` tetap label `View support`.

### 6.2. Role Assignment

| Role        | support.read | support.create | support.update |
| ----------- | ------------ | -------------- | -------------- |
| super_admin | ya           | ya             | ya             |
| admin       | ya           | ya             | ya             |
| manager     | ya           | ya             | ya             |
| staff       | ya           | ya             | ya             |
| viewer      | ya           | tidak          | tidak          |
| auditor     | tidak        | tidak          | tidak          |

Implementasi:

- `super_admin` memakai `PERMISSIONS` penuh.
- `admin` memakai `without("roles.delete")`; otomatis mendapat permission baru.
- `manager` dan `staff` ditambah eksplisit.
- `viewer` tidak berubah.
- `auditor` tidak berubah.

### 6.3. Action Matrix

| Action                | Permission        |
| --------------------- | ----------------- |
| View analytics        | `analytics.read`  |
| View reports          | `reports.read`    |
| Export report CSV     | `reports.export`  |
| View files            | `files.read`      |
| Upload file           | `files.upload`    |
| Delete file           | `files.delete`    |
| View billing          | `billing.read`    |
| View audit logs       | `audit_logs.read` |
| View support tickets  | `support.read`    |
| Create support ticket | `support.create`  |
| Reply/change status   | `support.update`  |
| Submit feedback       | `support.create`  |

### 6.4. Session Note

- Permission baru tersedia setelah login ulang.
- Session lama yang tersimpan tidak otomatis mendapat permission baru.
- Dokumentasi dan UI harus menyebut batasan ini.

---

## 7. Analytics Module

### 7.1. Route

`/analytics`.

Permission: `analytics.read`.

### 7.2. Preferences

- Preset Analytics terpisah dari Dashboard.
- Storage key: `uad-analytics-preset-v1`.
- Default: `general-business`.
- Range disimpan di component state, bukan localStorage.
- Default range: 30 hari.
- Range options: 7, 14, 30, 90.

### 7.3. Service

File: `features/analytics/services/analytics.service.ts`.

```ts
interface AnalyticsQuery {
  presetId: DashboardPresetId
  range: DashboardRange
  previewState?: "empty" | "error"
}

interface AnalyticsResultReady {
  status: "ready"
  snapshot: AnalyticsSnapshot
}

interface AnalyticsResultEmpty {
  status: "empty"
  preset: DashboardPreset
  period: DashboardPeriod
}

interface AnalyticsResultError {
  status: "error"
  message: string
  retryable: true
}

type AnalyticsResult =
  AnalyticsResultReady | AnalyticsResultEmpty | AnalyticsResultError
```

Service:

```ts
class AnalyticsService {
  constructor(private readonly dashboard: DashboardService) {}

  async getSnapshot(query: AnalyticsQuery): Promise<AnalyticsResult>
}
```

Mapping:

- `metric` widget -> `metrics`.
- `line` widget -> `trend`; fallback `area`.
- `bar` widget -> `comparison` dan `table`.
- `donut` widget -> `distribution`.
- Widget lain diabaikan.
- Jika tidak ada widget inti -> empty.
- Error dashboard -> error.

### 7.4. Types

```ts
interface AnalyticsComparisonRow {
  label: string
  current: number
  previous: number
  changePercent: number | null
}

interface AnalyticsSnapshot {
  preset: DashboardPreset
  period: DashboardPeriod
  comparisonLabel: string
  metrics: DashboardMetricValue[]
  trend: DashboardTrendData | null
  comparison: {
    rows: AnalyticsComparisonRow[]
    format: DashboardMetricFormat
  } | null
  distribution: {
    segments: DashboardDistributionSegment[]
    total: number
    format: DashboardMetricFormat
  } | null
}
```

### 7.5. UI

Components:

- `AnalyticsOverview`.
- `AnalyticsHeader`.
- `AnalyticsKpiGrid`.
- `AnalyticsTrendCard`.
- `AnalyticsComparisonCard`.
- `AnalyticsDistributionCard`.
- `AnalyticsBreakdownTable`.
- `AnalyticsSkeleton`.
- `AnalyticsStatePanel`.

Layout:

- PageHeader h1 `Analytics`.
- Header controls: preset select, 4 range buttons, comparison label.
- KPI row: primary metrics; grid 2/3/4 columns.
- Chart grid: trend full width atau 2 column dengan comparison.
- Distribution dan breakdown table.
- Chart memakai `ChartCard` dan Recharts.
- Table breakdown: label, current, previous, change.
- Empty: `No analytics data for this period.`
- Error: retry.
- Loading skeleton.

Rules:

- Trend chart accessible: `role="img"`, `aria-label`, sr-only summary.
- Bar/donut punya legend teks.
- Change percent memakai warna + arah teks/ikon.
- Preset selector menampilkan 6 preset.
- Range control `aria-pressed`.
- Tidak ada export Analytics.
- Tidak ada route per preset.

---

## 8. Reports Module

### 8.1. Routes

| Route           | Isi             | Permission       |
| --------------- | --------------- | ---------------- |
| `/reports`      | Report listing  | `reports.read`   |
| `/reports/[id]` | Report detail   | `reports.read`   |
| Export CSV      | Download action | `reports.export` |

### 8.2. Types

```ts
type ReportType =
  | "revenue"
  | "users"
  | "activity"
  | "billing"
  | "files"
  | "support"
  | "roles"
  | "audit"

type ReportStatus = "ready" | "archived"

type ReportFormat =
  "text" | "number" | "currency" | "percent" | "date" | "status"

interface ReportColumn {
  key: string
  label: string
  format: ReportFormat
}

interface ReportSummaryItem {
  label: string
  value: string | number
  format: Exclude<ReportFormat, "status" | "text">
}

interface Report {
  id: string
  title: string
  description: string
  type: ReportType
  status: ReportStatus
  periodLabel: string
  from: string
  to: string
  createdAt: string
  createdBy: string
  summary: ReportSummaryItem[]
  columns: ReportColumn[]
  rows: Record<string, string | number>[]
}
```

### 8.3. Fixtures

Delapan report deterministic:

1. Revenue by month.
2. User growth.
3. Role permission audit.
4. Notification delivery.
5. File storage usage.
6. Billing invoice register.
7. Support SLA.
8. Workspace activity.

Aturan:

- Setiap report memiliki 8-24 row.
- Satu report berstatus `archived`.
- `createdBy` memakai user ID fixture.
- `rows` memiliki ID unik.
- Data tidak dihitung ulang dari domain lain pada runtime.
- Fixture report adalah snapshot; tidak mengklaim live.

### 8.4. Repository & Service

```ts
interface ReportRepository {
  findAll(
    filters: ReportFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Report>>
  findById(id: string): Promise<Report | null>
}

class ReportService {
  list(...)
  getById(id: string): Promise<Report>
}
```

Filters:

```ts
interface ReportFilters {
  search?: string
  type?: ReportType
  status?: ReportStatus
}
```

Sort:

- title.
- createdAt.
- type.
- periodLabel.

### 8.5. Listing UI

- PageHeader `Reports`.
- Toolbar search, type select, status select, clear.
- Count text.
- DataTable columns: title/type, period, rows, status, created, actions.
- Mobile row.
- Row action View.
- Empty: no reports.
- No results: filters clear.
- Error retry.
- No create/edit/delete.

### 8.6. Detail UI

- Back link.
- H1 report title, description, status, period, created date/by.
- Summary cards.
- Export actions.
- Dynamic table dari columns/rows.
- Sticky header optional.
- Report table horizontal scroll hanya di desktop; mobile card/stack per row.
- `Report not found` state.

### 8.7. CSV Export

- Button visible jika `reports.export`.
- Membuat CSV seluruh `rows`, bukan hanya page.
- Header dari columns.
- Filename: `report-{type}-{from}-{to}.csv`.
- Toast success setelah download.
- Tanpa dependency.
- CSV utility test.

### 8.8. PDF Interface

- Button `Export PDF` disabled.
- Label `PDF (coming soon)`.
- Tooltip/description: `PDF export arrives with a real backend.`
- Tidak ada jsPDF.
- Tidak ada fake PDF.

---

## 9. Files Module

### 9.1. Route

`/files`.

Permission read: `files.read`.

Actions:

- Upload: `files.upload`.
- Delete: `files.delete`.

### 9.2. Folder Tree

Nested tree statis, read-only, tanpa folder CRUD.

```text
All files
├── Documents
│   ├── Contracts
│   └── Policies
├── Finance
│   ├── Invoices
│   └── Statements
└── Images
```

Type:

```ts
interface FileFolder {
  id: string
  name: string
  parentId: string | null
}
```

Folder IDs:

- `documents`
- `contracts`
- `policies`
- `finance`
- `invoices`
- `statements`
- `images`

Folder files:

- `folderId: string | null`.
- Root files memakai `null`.

Utilities:

- `buildFolderTree`.
- `getFolderBreadcrumbs(folderId)`.
- `getFolderDescendantIds(folderId)`.
- `isKnownFolderId`.

### 9.3. File Types

```ts
type FileCategory = "image" | "document" | "spreadsheet" | "archive" | "other"

type FilePreviewKind = "image" | "text" | "pdf" | "none"

interface FileItem {
  id: string
  name: string
  folderId: string | null
  category: FileCategory
  mimeType: string
  size: number
  ownerId: string
  previewKind: FilePreviewKind
  previewText?: string
  createdAt: string
  updatedAt: string
}
```

Aturan:

- `previewText` hanya untuk fixture text/CSV/Markdown kecil.
- Tidak ada `url`, blob, base64, atau binary di MockDatabase.
- `ownerId` harus user valid.
- `folderId` harus folder valid atau null.

### 9.4. Upload Constraints

- Maksimal 5 MB.
- Allowlist MIME/extension:
  - image/png, image/jpeg, image/webp, image/gif.
  - application/pdf.
  - text/plain, text/csv, text/markdown.
- Nama file maksimal 120 karakter.
- File kosong ditolak.
- Duplicate nama di folder yang sama ditolak dengan conflict.
- Error inline di dialog.
- Tidak ada file picker palsu.

### 9.5. Upload Flow

1. User membuka Upload dialog.
2. Pilih file dan folder tujuan.
3. Client memvalidasi ukuran/tipe.
4. `FileService.create` menyimpan metadata ke MockDatabase.
5. Audit `file.uploaded`.
6. Preview object URL/FileReader disimpan di client map untuk sesi ini.
7. Toast success dan refresh list.

Binary tidak dipersist. Reload menghapus preview isi file, metadata tetap jika persistence local.

### 9.6. Preview Rules

- Uploaded image: object URL di `<img width height alt>`.
- Uploaded text/CSV/Markdown: `File.text()` dan `<pre>`.
- Uploaded PDF: object URL di `<iframe title="PDF preview">`; fallback note jika browser tidak mendukung.
- Seeded text: `previewText`.
- Seeded image/PDF tanpa binary: tampilkan icon dan `Preview is not available for seeded files.`
- Object URL di-revoke saat unmount.
- Tidak ada preview palsu.

### 9.7. Repository & Service

```ts
interface FileRepository {
  findAll(filters, pagination, sort): Promise<PaginatedResult<FileItem>>
  findById(id): Promise<FileItem | null>
  create(input: CreateFileInput): Promise<FileItem>
  delete(id): Promise<void>
  nameExists(folderId: string | null, name: string): Promise<boolean>
}
```

```ts
interface CreateFileInput {
  name: string
  folderId: string | null
  category: FileCategory
  mimeType: string
  size: number
  ownerId: string
  previewKind: FilePreviewKind
}
```

`FileService`:

```ts
list(filters, pagination, sort)
getById(id)
create(input, context: { actorId: string })
delete(id, context: { actorId: string })
```

Audit:

- `file.uploaded`: summary `Uploaded file {name}.`, metadata `{ folderId, size, mimeType }`.
- `file.deleted`: summary `Deleted file {name}.`, metadata `{ folderId, size }`.
- Best-effort, tidak rollback.

### 9.8. Listing UI

- PageHeader `Files`.
- Actions: Upload button jika permission.
- Layout desktop: folder tree left + content right.
- Mobile: folder picker/breadcrumb sheet.
- Toolbar: search, category select, view toggle grid/list, clear.
- Count text.
- Grid: cards with file icon, name, folder, size, updated; click opens detail Sheet.
- List: DataTable dengan kolom name, category, size, owner, updated, actions.
- Pagination 10 di kedua mode.
- Empty folder state.
- No results.
- Error retry.
- Delete via detail Sheet atau row action.
- Delete confirmation dialog.
- Viewer read-only.

### 9.9. Detail Sheet

- File icon/preview.
- Name, folder path, category, MIME, size, owner, created, updated.
- Preview area.
- Actions Upload? Tidak.
- Delete button jika permission.
- Close/Escape/focus.
- Mobile full-width sheet.

---

## 10. Billing Module

### 10.1. Route

`/billing`.

Permission: `billing.read`.

Tabs:

- `?tab=overview` default.
- `?tab=plans`.
- `?tab=invoices`.
- `?tab=payment-methods`.

### 10.2. Types

```ts
type BillingCycle = "monthly" | "yearly"
type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled"
type InvoiceStatus = "paid" | "open" | "past_due" | "void"

interface BillingPlan {
  id: string
  name: string
  description: string
  monthlyPrice: number
  yearlyPrice: number
  features: string[]
  limits: {
    seats: number
    storageGb: number
    apiCalls: number
  }
}

interface Subscription {
  planId: string
  status: SubscriptionStatus
  cycle: BillingCycle
  renewsAt: string
  seatsUsed: number
  seatsIncluded: number
}

interface InvoiceLine {
  label: string
  amount: number
}

interface Invoice {
  id: string
  number: string
  issuedAt: string
  dueAt: string
  status: InvoiceStatus
  amount: number
  currency: "USD"
  planName: string
  periodStart: string
  periodEnd: string
  lineItems: InvoiceLine[]
}

interface PaymentMethod {
  id: string
  brand: "visa" | "mastercard"
  last4: string
  expiryMonth: number
  expiryYear: number
  isDefault: boolean
}

interface UsageMetric {
  id: string
  label: string
  used: number
  limit: number
  unit: "seats" | "gb" | "calls" | "projects"
}

interface BillingSnapshot {
  plans: BillingPlan[]
  subscription: Subscription
  currentPlan: BillingPlan
  invoices: Invoice[]
  paymentMethods: PaymentMethod[]
  usage: UsageMetric[]
}
```

### 10.3. Fixtures

Plans:

- Starter: $29/month, $290/year.
- Growth: $99/month, $990/year.
- Scale: $299/month, $2,990/year.

Subscription:

- Growth, active, monthly.
- Renewal dalam 18 hari dari `DEMO_NOW`.
- Seats 12/20.

Invoices:

- 8 invoice deterministic.
- Status: paid, open, one past_due.
- Nomor `INV-2026-0001` dan seterusnya.
- Line items plan + seats/addon.

Payment methods:

- Visa •••• 4242 default.
- Mastercard •••• 4444.

Usage:

- Seats 12/20.
- Storage 64/100 GB.
- API calls 620,000/1,000,000.
- Projects 8/20.

### 10.4. Service

```ts
class BillingService {
  constructor(private readonly repository: BillingRepository) {}
  async getSnapshot(): Promise<BillingSnapshot>
}
```

No mutation.

### 10.5. UI

Tabs:

- Overview.
- Plans.
- Invoices.
- Payment methods.

Header:

- PageHeader `Billing`.
- Current plan badge/status.

Overview:

- Current plan card: name, price, cycle, renewal, status.
- Usage meters (progress + used/limit + percent).
- Default payment method.
- Recent invoices 3.
- Link/tab buttons.

Plans:

- 3 plan cards.
- Current plan badge.
- Features list.
- CTA `Request plan change` -> dialog.
- Tidak ada "Most Popular" badge.
- Tidak ada highlight tier tengah.

Plan dialog:

- Current vs selected plan.
- Price monthly/yearly.
- Feature comparison.
- Notice `Plan changes are not applied in this demo.`
- CTA `Request plan change` hanya toast demo; tidak mutation.
- Close.

Invoices:

- List/table 8 invoice.
- Status badge, number, period, issued/due, amount, action View.
- Mobile cards.
- Invoice detail dialog: line items, totals, status, dates.
- No download, no payment.

Payment methods:

- Masked cards.
- Default badge.
- Expiry.
- `Add payment method` dialog:
  - Tidak ada form card.
  - Pesan `Payment methods arrive with a real billing provider. No card data is collected in this demo.`
  - Close.
- Tidak ada delete/set default.

### 10.6. Billing State

- Loading skeleton.
- Error retry.
- Empty state jika invoices kosong.
- Empty usage fallback.
- Query parameter tab invalid -> overview.

---

## 11. Audit Logs Module

### 11.1. Route

`/audit-logs`.

Permission: `audit_logs.read`.

Detail: Sheet/drawer, bukan route.

### 11.2. Type Changes

`AuditLog`:

```ts
ipAddress?: string
```

`CreateAuditLogInput`:

```ts
ipAddress?: string
```

Schema:

- `ipAddress` optional string, IPv4-like.
- Existing logs tanpa IP valid.
- UI menampilkan `Not recorded` jika kosong.

### 11.3. Action Registry

File: `features/audit-logs/config/audit-actions.ts`.

```ts
interface AuditActionMeta {
  action: string
  label: string
  group:
    | "user"
    | "role"
    | "settings"
    | "file"
    | "support"
    | "billing"
    | "notification"
}
```

Minimal action:

- `user.created`, `user.updated`, `user.status_changed`, `user.deleted`.
- `role.created`, `role.updated`, `role.deleted`.
- `settings.updated`.
- `file.uploaded`, `file.deleted`.
- `support.ticket_created`, `support.replied`, `support.status_changed`.
- `notification.marked_read`.
- `billing.viewed` (fixture lama).

Labels human-readable.

### 11.4. Repository & Service

Existing:

- `findAll(filters, pagination, sort)`.
- `findById`.
- `create`.

Tambahan:

- Filter `ipAddress`? Tidak perlu.
- `from`/`to` sudah ada.
- `action`, `entityType`, `actorId`.

### 11.5. Listing UI

- PageHeader `Audit Logs`.
- Toolbar:
  - Search summary/action/entity.
  - Action select.
  - Entity type select.
  - Actor select dari user options.
  - From date.
  - To date.
  - Clear.
- DataTable columns:
  - Time.
  - Actor.
  - Action.
  - Entity.
  - IP.
  - Actions (View).
- Sort createdAt desc default; allow action/entityType.
- Pagination 10.
- Mobile row.
- Detail Sheet.
- Empty/no results/error.
- Read-only.

### 11.6. Detail Sheet

- Summary.
- Actor name + email.
- Action label + raw key.
- Entity type/id.
- Timestamp.
- Mock IP.
- Metadata pretty JSON dalam `<pre>`.
- Copy ID? Optional copy button dengan toast. Bisa masuk.
- Escape/focus.

### 11.7. Fixtures

- 60 log existing diperluas dengan `ipAddress`.
- Tambah support/file templates.
- `createdAt` deterministic.
- Metadata minimal.

---

## 12. Support Module

### 12.1. Routes

| Route           | Isi                         | Permission       |
| --------------- | --------------------------- | ---------------- |
| `/support`      | Ticket queue, FAQ, feedback | `support.read`   |
| `/support/new`  | Create ticket               | `support.create` |
| `/support/[id]` | Ticket detail               | `support.read`   |

Actions:

- Reply/status: `support.update`.
- Feedback: `support.create`.

### 12.2. Types

```ts
type TicketStatus = "open" | "in_progress" | "waiting" | "resolved" | "closed"

type TicketPriority = "low" | "normal" | "high" | "urgent"

type TicketCategory = "technical" | "billing" | "account" | "feedback" | "other"

interface SupportTicket {
  id: string
  subject: string
  requesterId: string
  assigneeId?: string
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  createdAt: string
  updatedAt: string
}

interface SupportMessage {
  id: string
  ticketId: string
  authorId: string
  body: string
  createdAt: string
}
```

List row:

```ts
interface SupportTicketListRow {
  ticket: SupportTicket
  requester: { id: string; name: string; email: string }
  assignee: { id: string; name: string } | null
  messageCount: number
}
```

Detail:

```ts
interface SupportTicketDetail extends SupportTicketListRow {
  messages: Array<{
    message: SupportMessage
    author: { id: string; name: string; email: string }
  }>
}
```

### 12.3. Filters

```ts
interface SupportFilters {
  search?: string
  status?: TicketStatus
  priority?: TicketPriority
  category?: TicketCategory
}
```

Search: subject dan ticket ID.

Sort:

- updatedAt.
- createdAt.
- subject.
- status.

Pagination 10.

### 12.4. Create Contract

```ts
interface CreateTicketInput {
  subject: string
  category: TicketCategory
  priority: TicketPriority
  message: string
  requesterId: string
  actorId: string
}
```

Rules:

- Subject 5-120.
- Message 10-2000.
- Requester = actor.
- Status awal `open`.
- Assignee null.
- First message dibuat atomik dengan ticket.
- Audit `support.ticket_created`.
- Tidak ada notification.

### 12.5. Reply

```ts
interface ReplyTicketInput {
  ticketId: string
  body: string
  actorId: string
}
```

Rules:

- Body 1-2000.
- Ticket harus ada.
- Ticket `closed` tidak dapat direply.
- Message author = actor.
- `updatedAt` ticket diperbarui.
- Return ticket + message.
- Audit `support.replied`.
- Tidak ada notification.

### 12.6. Status Change

```ts
updateStatus(ticketId, status, context)
```

Rules:

- `closed` terminal; tidak bisa diubah.
- Non-closed boleh pindah ke status non-closed lain atau `closed`.
- `resolved` boleh reopen ke `open`/`in_progress`.
- Audit `support.status_changed` dengan metadata `{ from, to }`.
- Tidak ada notification.

### 12.7. Feedback

- Dialog di `/support`.
- Field message 10-1000.
- Membuat ticket category `feedback`, subject `Workspace feedback`, priority `normal`, status `open`.
- Memakai `support.create`.
- Toast success + `View ticket`.
- Tidak ada collection feedback terpisah.

### 12.8. FAQ

- 6 item statis relevan:
  - How tickets work.
  - Status meanings.
  - Response expectations.
  - Attachments unavailable.
  - Demo data behavior.
  - Where feedback goes.
- `<details>/<summary>` accessible.
- Tidak ada FAQ generik marketing.

### 12.9. Ticket Visibility

- Semua user dengan `support.read` melihat semua workspace ticket.
- Viewer read-only.
- Tidak ada filter current-user-only.
- Requester ditampilkan di list/detail.

### 12.10. UI

List:

- PageHeader `Support`.
- Actions: New ticket jika `support.create`.
- Toolbar search/status/priority/category/clear.
- DataTable columns subject/requester/status/priority/category/updated/actions.
- Mobile row.
- FAQ section.
- Feedback card/dialog.
- Empty/no results/error.

Create:

- Full page `/support/new`.
- Form RHF: subject, category, priority, message.
- Cancel ke `/support`.
- Submit -> detail ticket.
- PermissionRouteGuard.

Detail:

- Back link.
- H1 subject.
- Status, priority, category badges.
- Requester, assignee, created/updated.
- Message timeline ascending.
- Reply form jika `support.update` dan ticket tidak closed.
- Status select jika `support.update` dan tidak closed.
- Read-only notice jika tidak punya update.
- Closed notice.
- Not found state.

### 12.11. Repository

```ts
interface SupportRepository {
  findAllTickets(
    filters,
    pagination,
    sort
  ): Promise<PaginatedResult<SupportTicket>>
  findTicketById(id): Promise<SupportTicket | null>
  findMessages(ticketId): Promise<SupportMessage[]>
  countMessages(ticketId): Promise<number>
  createTicketWithMessage(input): Promise<{ ticket; message }>
  addReply(input): Promise<{ ticket; message }>
  updateStatus(id, status): Promise<SupportTicket>
}
```

Atomic:

- `createTicketWithMessage` satu `database.mutate`.
- `addReply` satu mutation untuk message + ticket updatedAt.
- `updateStatus` satu mutation.

Service:

```ts
class SupportService {
  list(filters, pagination, sort)
  getById(id)
  create(input, context)
  reply(ticketId, body, context)
  updateStatus(ticketId, status, context)
}
```

Audit only. No notification.

---

## 13. Mock Data & Persistence

### 13.1. MockDatabase Snapshot

Tambah koleksi:

```ts
files: FileItem[]
supportTickets: SupportTicket[]
supportMessages: SupportMessage[]
```

`MockCollectionName`:

```ts
;"users" |
  "roles" |
  "notifications" |
  "auditLogs" |
  "files" |
  "supportTickets" |
  "supportMessages"
```

Sequences:

- files.
- supportTickets.
- supportMessages.

ID prefix:

- files: `file`.
- support tickets: `tkt`.
- support messages: `msg`.

### 13.2. Persistence Schema

`mockDatabaseSnapshotSchema`:

- files array.
- supportTickets array.
- supportMessages array.
- sequences keys.

Invalid payload fallback ke reset fixtures.

### 13.3. Referential Integrity

- `file.ownerId` harus user valid.
- `file.folderId` harus folder valid atau null.
- `supportTicket.requesterId` harus user valid.
- `supportTicket.assigneeId` jika ada harus user valid.
- `supportMessage.ticketId` harus ticket valid.
- `supportMessage.authorId` harus user valid.
- Audit actor tetap valid.
- Notification target tetap valid.

### 13.4. Fixtures

| Fixture    | Jumlah            |
| ---------- | ----------------- |
| Files      | 18 file           |
| Folders    | 7 folder statis   |
| Tickets    | 12 ticket         |
| Messages   | 32 message        |
| Reports    | 8 report          |
| Plans      | 3 plan            |
| Invoices   | 8 invoice         |
| Payments   | 2 payment method  |
| Usage      | 4 metric          |
| Audit logs | 60+ log dengan IP |

Aturan:

- Deterministic ID dan timestamp.
- Tidak ada data acak runtime.
- Tidak ada auth credential berubah.
- Support ticket requester memakai user fixture.
- File owner memakai user fixture.
- Report createdBy memakai user fixture.

### 13.5. Persistence Default

- Default tetap `memory`.
- File upload dan support write hilang saat full reload pada mode memory.
- `NEXT_PUBLIC_MOCK_PERSISTENCE=local` mempertahankan metadata file, ticket, message, audit.
- Preview binary tetap hilang setelah reload.
- Settings/session/preferences tetap localStorage seperti Phase 7.

### 13.6. Reset

`resetMockData` mereset files/tickets/messages/audit ke fixture.
Read-only fixture reports/billing/folders tidak berubah.

---

## 14. Routes, Navigation & Guards

### 14.1. Route Map

| Route           | Module     | Read permission   | Guard tambahan   |
| --------------- | ---------- | ----------------- | ---------------- |
| `/analytics`    | analytics  | `analytics.read`  | -                |
| `/reports`      | reports    | `reports.read`    | -                |
| `/reports/[id]` | reports    | `reports.read`    | -                |
| `/files`        | files      | `files.read`      | -                |
| `/billing`      | billing    | `billing.read`    | -                |
| `/audit-logs`   | audit-logs | `audit_logs.read` | -                |
| `/support`      | support    | `support.read`    | -                |
| `/support/new`  | support    | `support.read`    | `support.create` |
| `/support/[id]` | support    | `support.read`    | -                |

### 14.2. Navigation

- Module registry sudah `phase: 8`; tetap.
- Sidebar tetap menampilkan module sesuai permission.
- Detail route tidak muncul di sidebar.
- Active navigation tetap top-level.
- Breadcrumb:
  - Reports > Report title.
  - Support > New ticket / Ticket subject.
  - Files/Billing/Audit/Analytics module only.

### 14.3. Guards

- `ModuleAccessGuard` untuk module read.
- `PermissionRouteGuard` untuk `/support/new`.
- `PermissionGate`/conditional untuk upload/delete/reply/status/export.
- `support.read` tidak otomatis memberi write.
- UI bukan security boundary; dokumentasikan.

---

## 15. State, Feedback & QA States

### 15.1. Loading

- Page skeleton.
- DataTable skeleton.
- Chart skeleton.
- File grid skeleton.
- Billing skeleton.
- Support timeline skeleton.
- `aria-busy`.
- Tidak ada spinner full-page saat mutation.

### 15.2. Empty

- Analytics no data.
- Reports no reports.
- Files empty folder.
- Billing no invoices/payment methods.
- Audit no logs.
- Support no tickets.
- No-results berbeda dari empty.
- Action next step jika memungkinkan.

### 15.3. Error

- Fetch error + retry.
- Mutation error inline/toast.
- Delete file conflict.
- Support not found/closed reply.
- `role="alert"`.
- Tidak ada stack trace.

### 15.4. Success

- Toast upload/delete/reply/status/create ticket/CSV download.
- Navigate ke ticket detail setelah create.
- Refresh list.
- Reset form.
- Feedback toast.

### 15.5. Confirmation

- Delete file.
- Support status change ke closed? Confirmation untuk closed.
- Tidak perlu confirmation untuk reply.
- Plan change dialog bukan mutation.
- AlertDialog accessible.

### 15.6. QA Preview State

Untuk browser QA, list/detail pages mendukung query:

- `?state=empty`.
- `?state=error`.

Modul:

- Analytics.
- Reports.
- Files.
- Billing.
- Audit logs.
- Support.

Aturan:

- Hanya memengaruhi data view.
- Tidak mengubah fixture.
- Dokumentasikan sebagai demo QA hook.
- Detail tidak memakai state ini; gunakan ID invalid untuk not found.
- Billing empty/error menggantikan snapshot view dengan state panel.

---

## 16. Visual, Responsive & Accessibility

### 16.1. Visual Direction

- Reuse Phase 2/3/7.
- Data-dense, calm, professional.
- PageHeader h1 + actions.
- Surface border subtle, shadow minimal.
- Tidak ada gradient dekoratif, blob, glass, atau glow.
- Analytics chart palette existing.
- Billing plan cards tidak memakai "Most Popular".
- File grid bukan kartu seragam untuk semua konten; icon membedakan tipe.
- Support timeline jelas dan tenang.
- Audit table padat.
- Status/priority selalu teks + badge.
- PDF disabled terlihat jelas.

### 16.2. Responsive

- 320, 390, 768, 1024, 1440.
- No horizontal page overflow.
- Analytics KPI 1/2/4 columns.
- Charts responsive.
- Files: tree drawer/sheet mobile, grid 2 cols 320/390.
- Billing tabs horizontal scroll.
- Invoice table mobile cards.
- Audit table mobile cards.
- Support table mobile cards.
- Support detail timeline stack.
- Dialogs/Sheets fit 320.
- Touch target 44px.
- Toast tidak menutupi aksi.

### 16.3. Accessibility

- Satu h1 per page.
- Form labels visible.
- Error `aria-describedby`.
- Table sort `aria-sort`.
- Chart `role="img"` + sr-only summary.
- Legend teks.
- File input label dan error.
- Preview image alt.
- PDF iframe title.
- Dialog focus trap/Escape.
- Sheet focus trap/Escape.
- Tabs keyboard.
- FAQ `<details>` keyboard.
- Status tidak warna-only.
- Focus visible.
- Reduced motion.
- Download button memberi nama file.
- `aria-live` untuk toast/status.

---

## 17. File Plan

### 17.1. Create: Shared

```text
lib/utils/csv.ts
lib/utils/mock-ip.ts
lib/utils/file-size.ts
features/users/hooks/use-user-options.ts
```

### 17.2. Create: Analytics

```text
features/analytics/types/analytics.types.ts
features/analytics/schemas/analytics.schema.ts
features/analytics/services/analytics.service.ts
features/analytics/hooks/use-analytics.ts
features/analytics/utils/analytics-storage.ts
features/analytics/utils/analytics-preview-state.ts
features/analytics/components/analytics-overview.tsx
features/analytics/components/analytics-header.tsx
features/analytics/components/analytics-kpi-grid.tsx
features/analytics/components/analytics-trend-card.tsx
features/analytics/components/analytics-comparison-card.tsx
features/analytics/components/analytics-distribution-card.tsx
features/analytics/components/analytics-breakdown-table.tsx
features/analytics/components/analytics-skeleton.tsx
features/analytics/components/analytics-state-panel.tsx
features/analytics/index.ts
```

### 17.3. Create: Reports

```text
features/reports/types/report.types.ts
features/reports/schemas/report.schema.ts
features/reports/repositories/report.repository.ts
features/reports/services/report.service.ts
features/reports/hooks/use-reports.ts
features/reports/hooks/use-report.ts
features/reports/utils/report-table.ts
features/reports/utils/report-csv.ts
features/reports/components/report-management.tsx
features/reports/components/report-table.tsx
features/reports/components/report-toolbar.tsx
features/reports/components/report-detail.tsx
features/reports/components/report-summary.tsx
features/reports/components/report-export-actions.tsx
features/reports/index.ts
infrastructure/repositories/mock/report.mock-repository.ts
infrastructure/mock/datasets/reports.mock.ts
```

### 17.4. Create: Files

```text
features/files/types/file.types.ts
features/files/schemas/file.schema.ts
features/files/config/file-folders.ts
features/files/repositories/file.repository.ts
features/files/services/file.service.ts
features/files/hooks/use-files.ts
features/files/hooks/use-folders.ts
features/files/hooks/use-file-previews.ts
features/files/utils/file-tree.ts
features/files/utils/file-category.ts
features/files/utils/file-validation.ts
features/files/utils/file-table.ts
features/files/components/file-manager.tsx
features/files/components/file-toolbar.tsx
features/files/components/file-folder-tree.tsx
features/files/components/file-breadcrumbs.tsx
features/files/components/file-grid.tsx
features/files/components/file-list.tsx
features/files/components/file-upload-dialog.tsx
features/files/components/file-detail-sheet.tsx
features/files/components/file-delete-dialog.tsx
features/files/components/file-preview.tsx
features/files/components/file-icon.tsx
features/files/index.ts
infrastructure/repositories/mock/file.mock-repository.ts
infrastructure/mock/datasets/files.mock.ts
```

### 17.5. Create: Billing

```text
features/billing/types/billing.types.ts
features/billing/schemas/billing.schema.ts
features/billing/repositories/billing.repository.ts
features/billing/services/billing.service.ts
features/billing/hooks/use-billing.ts
features/billing/utils/billing-format.ts
features/billing/components/billing-page.tsx
features/billing/components/billing-tabs.tsx
features/billing/components/billing-overview.tsx
features/billing/components/plan-grid.tsx
features/billing/components/plan-change-dialog.tsx
features/billing/components/invoice-list.tsx
features/billing/components/invoice-detail-dialog.tsx
features/billing/components/payment-methods.tsx
features/billing/components/payment-method-dialog.tsx
features/billing/components/usage-meters.tsx
features/billing/components/current-plan-card.tsx
features/billing/index.ts
infrastructure/repositories/mock/billing.mock-repository.ts
infrastructure/mock/datasets/billing.mock.ts
```

### 17.6. Create: Audit Logs UI

```text
features/audit-logs/config/audit-actions.ts
features/audit-logs/hooks/use-audit-logs.ts
features/audit-logs/hooks/use-audit-log.ts
features/audit-logs/utils/audit-table.ts
features/audit-logs/components/audit-log-management.tsx
features/audit-logs/components/audit-log-toolbar.tsx
features/audit-logs/components/audit-log-table.tsx
features/audit-logs/components/audit-log-detail-sheet.tsx
features/audit-logs/components/audit-action-badge.tsx
```

### 17.7. Create: Support

```text
features/support/types/support.types.ts
features/support/schemas/support.schema.ts
features/support/repositories/support.repository.ts
features/support/services/support.service.ts
features/support/hooks/use-support-tickets.ts
features/support/hooks/use-support-ticket.ts
features/support/utils/support-table.ts
features/support/config/support-meta.ts
features/support/config/support-faq.ts
features/support/components/support-center.tsx
features/support/components/support-toolbar.tsx
features/support/components/support-ticket-table.tsx
features/support/components/support-ticket-form.tsx
features/support/components/support-create-page.tsx
features/support/components/support-ticket-detail.tsx
features/support/components/ticket-message-list.tsx
features/support/components/ticket-reply-form.tsx
features/support/components/ticket-status-control.tsx
features/support/components/support-faq.tsx
features/support/components/support-feedback-dialog.tsx
features/support/index.ts
infrastructure/repositories/mock/support.mock-repository.ts
infrastructure/mock/datasets/support.mock.ts
```

### 17.8. Create: Routes

```text
app/(dashboard)/analytics/page.tsx
app/(dashboard)/reports/[id]/page.tsx
app/(dashboard)/files/page.tsx
app/(dashboard)/billing/page.tsx
app/(dashboard)/audit-logs/page.tsx
app/(dashboard)/support/new/page.tsx
app/(dashboard)/support/[id]/page.tsx
```

### 17.9. Modify

```text
package.json (tidak ada dependency baru; hanya jika perlu script)
features/roles/types/role.types.ts
features/roles/config/permission-groups.ts
features/roles/services/role.service.ts (tidak berubah kontrak)
infrastructure/mock/datasets/roles.mock.ts
infrastructure/mock/datasets/audit-logs.mock.ts
infrastructure/mock/datasets/shared.ts (jika helper IP)
infrastructure/mock/fixtures/index.ts
infrastructure/mock/store/mock-database.types.ts
infrastructure/mock/store/next-id.ts
infrastructure/mock/store/referential-integrity.ts
infrastructure/mock/persistence/snapshot.schema.ts
features/audit-logs/types/audit-log.types.ts
features/audit-logs/schemas/audit-log.schema.ts
features/audit-logs/index.ts
composition/container.ts
composition/index.ts
app/(dashboard)/analytics/page.tsx
app/(dashboard)/reports/page.tsx
app/(dashboard)/files/page.tsx
app/(dashboard)/billing/page.tsx
app/(dashboard)/audit-logs/page.tsx
app/(dashboard)/support/page.tsx
tests existing yang terpengaruh
docs/ARCHITECTURE.md
docs/DESIGN.md
docs/COMPONENTS.md
docs/DEVELOPMENT.md
docs/IMPLEMENTATION_PLAN.md
README.md
docs/specifications/phase-5-mock-auth-configuration.md
docs/specifications/phase-7-core-modules.md
docs/specifications/phase-8-advanced-modules.md
```

### 17.10. Not Touched

```text
app/(auth)
app/(dashboard)/dashboard
app/(dashboard)/users
app/(dashboard)/roles
app/(dashboard)/notifications
app/(dashboard)/settings
features/dashboard/*
features/users/*
features/roles/* (kecuali permission)
features/notifications/*
components/theme/*
components/ui/* (kecuali bug yang ditemukan)
```

---

## 18. Testing

### 18.1. Unit Tests

`tests/unit/permissions/advanced-permissions.test.ts`

- 25 permission unik.
- Support group lengkap.
- Role assignment.
- Label support.

`tests/unit/analytics/analytics.test.ts`

- Preset mapping.
- Range period.
- Comparison label.
- Missing widget fallback.
- Storage preset.

`tests/unit/reports/report-csv.test.ts`

- Escape comma/quote/newline.
- Header.
- BOM.
- Download filename.
- CSV rows seluruh data.

`tests/unit/files/file-validation.test.ts`

- Size limit.
- MIME allowlist.
- Empty name.
- Duplicate name.
- Category detection.

`tests/unit/files/file-tree.test.ts`

- Breadcrumb nested.
- Descendant IDs.
- Unknown folder.
- Root files.

`tests/unit/audit/audit-ip.test.ts`

- Deterministic IP.
- Format.
- Fallback.

`tests/unit/support/support-schema.test.ts`

- Subject/message validation.
- Status transition.
- Closed terminal.
- Feedback mapping.

`tests/unit/billing/billing-format.test.ts`

- USD format.
- Invoice status.
- Usage percent.
- Plan current.

### 18.2. Integration Tests

`tests/integration/core/analytics.test.ts`

- 6 preset ready.
- 4 range.
- Comparison previous period.
- Empty/error.
- Deterministic.

`tests/integration/core/reports.test.ts`

- List filter/sort/pagination.
- Detail.
- Not found.
- CSV rows.
- Archived filter.

`tests/integration/core/files.test.ts`

- Create metadata + audit.
- Duplicate name conflict.
- Invalid folder.
- Delete + audit.
- Referential integrity.
- Reset.

`tests/integration/core/billing.test.ts`

- Snapshot plans/subscription/invoices/payment/usage.
- Current plan.
- Deterministic.
- No mutation.

`tests/integration/core/audit-logs.test.ts`

- Filter action/entity/actor/date.
- IP.
- Detail.
- Pagination.
- New file/support actions.

`tests/integration/core/support.test.ts`

- Create ticket + first message + audit.
- Reply + audit.
- Closed reply conflict.
- Status change + audit.
- Closed terminal.
- Not found.
- List row names/count.
- Feedback.
- No notification side effect.

`tests/integration/permissions/advanced-roles.test.ts`

- Super/Admin/Manager/Staff support create/update.
- Viewer read only.
- Auditor no support.
- Auth schema 25 permissions.

### 18.3. Browser QA

- Login 5 akun.
- Analytics 6 preset, 4 range, comparison, charts, responsive.
- Reports list/filter/sort/pagination/detail/CSV download/PDF disabled.
- Files tree navigation, grid/list, search/category, upload success/reject, preview image/text/PDF, delete confirm, viewer read-only.
- Billing tabs, overview, plans dialog, invoices detail, payment dialog, responsive.
- Audit filters, actor/action/entity/date, detail sheet IP/metadata.
- Support list/filter, create ticket, detail, reply, status, closed state, FAQ, feedback, viewer read-only.
- Empty/no-result/error QA query.
- 320/390/768/1024/1440.
- Light/dark.
- Keyboard dialogs/sheets/tabs.
- No console error.
- Phase 7 flows tetap berfungsi.

### 18.4. Quality Gate

```bash
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
```

---

## 19. Implementation Order

1. Update permission catalog, labels, groups, role fixtures, tests.
2. Update Auth schema/tests untuk 25 permission.
3. Add shared CSV, mock IP, file size, user options.
4. Add types/schemas reports/files/billing/support/analytics.
5. Add fixtures reports/files/billing/support/folders.
6. Extend MockDatabase snapshot/sequences/schema/referential integrity/reset.
7. Extend audit type/schema/fixtures/actions with IP and new actions.
8. Add repositories/services report/file/billing/support/analytics.
9. Wire container services.
10. Build analytics page.
11. Build reports.
12. Build files.
13. Build billing.
14. Build audit logs.
15. Build support.
16. Add routes and guards.
17. Tests.
18. Browser QA.
19. Docs/status.
20. Quality gate.

---

## 20. Verification & Acceptance

### 20.1. Acceptance Mapping

| Phase 8 Task                 | Bukti                                                 |
| ---------------------------- | ----------------------------------------------------- |
| `features/analytics`         | AnalyticsService, 6 preset, 4 range, charts           |
| `features/reports`           | ReportService, list/detail, CSV                       |
| Report list/detail/export    | Route `/reports`, `/reports/[id]`, download           |
| `features/files`             | FileService, tree, grid/list, upload, preview, delete |
| File grid/list/upload/detail | FileManager, dialogs, Sheet                           |
| `features/billing`           | BillingService, tabs, plans, invoices, methods        |
| Billing tabs                 | Query `?tab=`                                         |
| `features/audit-logs`        | AuditLogService, table, filters, Sheet                |
| `features/support`           | SupportService, list/new/detail                       |
| Support detail               | `/support/[id]`, timeline, reply, status              |
| Registry integration         | Module registry + navigation + permission             |
| Loading/empty/error state    | Section 15 + QA query                                 |

### 20.2. Acceptance Checklist

- [ ] Analytics 6 preset dan 4 range berfungsi.
- [ ] Analytics comparison dan charts benar.
- [ ] Reports list/filter/sort/pagination.
- [ ] Report detail.
- [ ] CSV download nyata.
- [ ] PDF interface disabled dan jujur.
- [ ] Files nested folder navigation.
- [ ] Files grid/list.
- [ ] Upload metadata dan validasi.
- [ ] Image/text/PDF preview sesuai batas.
- [ ] File delete dan audit.
- [ ] Billing tabs.
- [ ] Plan comparison dialog tanpa mutation.
- [ ] Invoice detail.
- [ ] Payment method read-only.
- [ ] Audit filter dan detail IP/metadata.
- [ ] Support list/detail.
- [ ] Support create/reply/status.
- [ ] Support FAQ/feedback.
- [ ] Support permissions/roles.
- [ ] Empty/no-result/error.
- [ ] Responsive 320-1440.
- [ ] Light/dark.
- [ ] Keyboard/focus.
- [ ] No console error.
- [ ] Phase 7 tetap berfungsi.
- [ ] Quality gate lulus.

---

## 21. Documentation Updates

| Dokumen                              | Perubahan                                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `ARCHITECTURE.md`                    | Service baru, data source matrix, MockDatabase collections, support permission |
| `DESIGN.md`                          | Analytics, reports, files, billing, audit, support patterns                    |
| `COMPONENTS.md`                      | Advanced components dan status installed                                       |
| `DEVELOPMENT.md`                     | Advanced module workflow, CSV, file upload, support permissions                |
| `IMPLEMENTATION_PLAN.md`             | Phase 8 status, tasks, acceptance, snapshot test count, changelog              |
| `README.md`                          | Phase 8 status, routes, limitations                                            |
| `phase-5-mock-auth-configuration.md` | 25 permission, support create/update, role assignment                          |
| `phase-7-core-modules.md`            | Catatan permission support dan dependency advanced modules                     |
| `phase-8-advanced-modules.md`        | Status implementasi dan implementation notes                                   |

---

## 22. Risks & Trade-offs

| Risiko                        | Dampak                              | Mitigasi                                  |
| ----------------------------- | ----------------------------------- | ----------------------------------------- |
| Support permission baru       | Session lama belum punya permission | Re-login note; tests                      |
| Support write + audit         | Data bertambah, audit noise         | Audit only; no actor notification         |
| Billing read-only             | PRD upgrade UI tidak mengubah data  | Dialog demo notice; dokumentasi           |
| File binary tidak persist     | Preview hilang setelah reload       | Metadata tetap; honest preview note       |
| File 5 MB limit               | File besar ditolak                  | Inline error; dokumentasi                 |
| Nested folder static          | Tidak ada folder CRUD               | Scope non-goal; spesifikasi jelas         |
| PDF disabled                  | User tidak dapat PDF                | Label coming soon; tidak fake             |
| Analytics duplicate dashboard | Data ganda jika tidak reuse         | Compose DashboardService, bukan duplikasi |
| Reports static                | Tidak live dari domain lain         | Sebut snapshot; deterministic             |
| CSV injection                 | Cell berbahaya di Excel             | Escape; prefix formula? Lihat catatan     |
| Mock IP                       | Bukan IP nyata                      | Label mock; deterministic                 |
| Support all tickets visible   | Viewer melihat semua ticket         | Permission support.read; demo data        |
| Billing no mutation           | Action plan tidak persist           | Demo notice; no permission baru           |
| File seed preview             | Tidak ada binary                    | Preview unavailable notice                |
| Persistence memory            | Write hilang saat reload            | Existing mode; local persistence opsional |
| Privacy card data             | Jangan kumpulkan card               | Dialog no form; no card data              |
| Touch target                  | Data padat di 320                   | Mobile cards, 44px target                 |
| Chart accessibility           | SVG sulit dibaca screen reader      | sr-only summary dan legend teks           |

Catatan CSV injection:

- Cell yang dimulai `=`, `+`, `-`, `@` dan bukan angka diberi prefix apostrophe untuk mencegah formula injection. Unit test.

---

## 23. Review Notes

Keputusan yang perlu disetujui sebelum coding:

1. Support write dan dua permission baru.
2. Billing read-only + dialog simulasi.
3. File binary tidak dipersist.
4. PDF disabled.
5. Nested folder read-only.
6. Analytics preset terpisah.
7. Semua support.read melihat semua ticket.
8. Audit only, tanpa actor notification.

---

## 24. Implementation Notes

**Status:** Implemented - Verified (2026-12-10).

### 24.1. Delivered

- Analytics preset-aware dengan storage terpisah, 6 preset, 4 range, KPI, trend, comparison, distribution, dan breakdown.
- Reports 8 fixture, list/filter/sort/pagination, detail, CSV download nyata, PDF disabled.
- Files nested folder tree, grid/list, search/category, upload metadata, preview sesi, delete, audit.
- Billing tabs via query param, current plan, usage, invoices, payment methods, plan comparison dialog, invoice detail.
- Audit logs filters, mock IP, action labels, detail Sheet.
- Support ticket list, create page, detail, reply, status, FAQ, feedback ticket.
- Permission `support.create`/`support.update`, role assignments, audit-only side effects.
- MockDatabase collections `files`, `supportTickets`, `supportMessages`, sequences, schema, referential integrity.
- Reports/billing/analytics read-only fixtures; no dependency baru.

### 24.2. Implementation Details

- `AnalyticsService` composes `DashboardService` rather than duplicating metric math. Preset data comes from the existing deterministic dashboard fixture.
- `useFiles` treats "All files" as no folder filter (`undefined`), so root files appear in the all-files view. Folder selection filters exact folder IDs.
- File binary content is never stored. Text/images/PDF previews use FileReader/object URLs only for the current session.
- Reports CSV uses the shared `lib/utils/csv.ts` utility with BOM and formula-injection protection.
- Billing has no mutation. Plan and payment dialogs explain the demo boundary; invoice data is fixture-only.
- Support create and first message are atomic in one MockDatabase mutation. Reply updates message and ticket updatedAt atomically.
- Support audit actions: `support.ticket_created`, `support.replied`, `support.status_changed`.
- File audit actions: `file.uploaded`, `file.deleted`.
- Audit IP is deterministic from actor ID and explicitly labeled mock.

### 24.3. Deviations

- Analytics default preset remains `general-business`. That preset has a trend but no bar/donut widgets; richer presets expose comparison and distribution.
- Reports and billing are read-only fixture repositories, not MockDatabase collections, per hybrid decision.
- Folder tree is static read-only; no folder CRUD.
- PDF export is a disabled interface.
- Support feedback becomes a ticket in category `feedback` instead of a separate feedback collection.
- No `use-audit-log` hook or `[id]` audit route; detail uses the loaded row in a Sheet.
- File grid view is a custom responsive grid; list view reuses DataTable.

### 24.4. Verification

- `format:check`, `lint`, `typecheck` lulus.
- `test`: 262 unit/integration tests lulus.
- `build` lulus.
- Browser QA: 5 akun, analytics presets/ranges, report CSV download, file upload/preview/delete, billing tabs/dialogs/invoices, audit filters/IP/detail, support create/reply/status/feedback, 320/390/768/1024/1440, light/dark, no console error.

---

**Status spec:** Implemented - Verified.
