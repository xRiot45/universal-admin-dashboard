# Phase 6 - Dashboard System Technical Specification

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Phase 6 Dashboard System Technical Specification                                                                                                                                                                                                                          |
| Produk              | Universal Admin Dashboard                                                                                                                                                                                                                                                 |
| Versi dokumen       | 1.0.0                                                                                                                                                                                                                                                                     |
| Versi produk        | 0.0.1                                                                                                                                                                                                                                                                     |
| Status              | Implemented - Verified                                                                                                                                                                                                                                                    |
| Bahasa              | Indonesia                                                                                                                                                                                                                                                                 |
| Terakhir diperbarui | 2026-12-10                                                                                                                                                                                                                                                                |
| Phase               | 6 - Dashboard System                                                                                                                                                                                                                                                      |
| Dokumen terkait     | [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [DESIGN.md](../DESIGN.md), [COMPONENTS.md](../COMPONENTS.md), [DEVELOPMENT.md](../DEVELOPMENT.md), [phase-5-mock-auth-configuration.md](./phase-5-mock-auth-configuration.md) |

Dokumen ini adalah spesifikasi teknis Phase 6. Implementasi tidak boleh menyimpang tanpa memperbarui spec ini dan dokumen terkait.

## Daftar Isi

1. Decision Log
2. Scope & Non-Goals
3. Baseline Codebase
4. Architecture Overview
5. Data Contracts
6. Mock Fixture & Determinism
7. Date Range & Comparison
8. Preset Configuration
9. Widget Configuration & Registry
10. Dashboard Service
11. Dashboard State & Preferences
12. Page Composition & Layout
13. Shared Data Display Components
14. Chart System
15. Widget Specifications
16. Quick Actions & Permissions
17. Loading, Empty, Error & QA States
18. Responsive & Accessibility
19. Visual Direction
20. File Plan
21. Testing
22. Implementation Order
23. Verification & Acceptance
24. Documentation Updates
25. Risks & Trade-offs
26. Implementation Notes

---

## 1. Decision Log

| Topik                | Keputusan                                                               |
| -------------------- | ----------------------------------------------------------------------- |
| Preset activation    | Preview selector, default dari `APP_CONFIG.dashboardPreset`             |
| Preset persistence   | localStorage `uad-dashboard-preset-v1`                                  |
| Date range           | Segmented `7D`, `14D`, `30D`, `90D`                                     |
| Default range        | Mengikuti `DashboardPreset.defaultRange`                                |
| Range persistence    | Tidak disimpan                                                          |
| Perbandingan         | Periode sebelumnya dengan panjang sama                                  |
| Data source          | Read model dashboard mandiri, fixture deterministik, tanpa MockDatabase |
| Data persistence     | Tidak ada                                                               |
| Chart library        | Recharts 3.11.3 dan `react-is` 19.3.1                                   |
| Chart palette        | Mengikuti theme preset, varian light/dark                               |
| Chart palette editor | Tidak ada di Phase 6                                                    |
| Widget composition   | Preset menentukan widget, urutan, size, title, dan visibility           |
| Quick actions        | Widget keenam hanya pada General Business                               |
| KPI layout           | Satu primary dan tiga secondary dalam satu surface                      |
| KPI config           | Config typed per preset                                                 |
| Widget editor        | Tidak ada reorder, visibility toggle, atau drag and drop                |
| Loading              | Skeleton saat hydration, tanpa delay buatan                             |
| Empty/error          | Service injection dan query QA `?state=empty` / `?state=error`          |
| Visual direction     | Executive operations, data-first, satu focal point per preset           |
| Route                | Hanya `/dashboard`, tidak ada route per preset                          |
| Testing              | Vitest unit/integration dan browser QA manual, tanpa RTL/Playwright     |

### 1.1. Catatan Penyimpangan PRD

PRD menyebut preset aktif dipilih melalui `AppConfig` dan settings hanya preview. Phase 6 menambahkan **preview selector** di dashboard supaya keenam preset dapat diperiksa tanpa rebuild.

Aturan penyimpangan:

- `APP_CONFIG.dashboardPreset` tetap menjadi default deployment.
- Selector hanya mengubah pilihan preview di browser, bukan `APP_CONFIG`.
- Pilihan disimpan di localStorage agar preview bertahan saat reload.
- Selector diberi label jelas sebagai preset preview.
- Tidak ada endpoint, route, atau runtime editor untuk mengubah config deployment.

---

## 2. Scope & Non-Goals

### 2.1. Scope

- Dashboard `/dashboard` nyata, bukan placeholder.
- Enam preset dengan data dan konfigurasi masing-masing.
- Sepuluh widget kind dirender dari registry.
- Primary metric surface dengan satu KPI utama dan tiga KPI pendukung.
- Line, area, bar, dan donut chart.
- Activity feed, recent records, progress list, quick actions, deadline list.
- Preset preview selector dan localStorage preference.
- Date range filter `7D`, `14D`, `30D`, `90D`.
- Perbandingan dengan periode sebelumnya.
- Fixture deterministik 180 hari.
- Repository, service, hook, dan components dashboard.
- Chart palette per theme preset.
- Loading, empty, error, dan widget-level empty state.
- Unit dan integration test.
- Browser QA responsive, keyboard, light/dark, dan permission.

### 2.2. Non-Goals

- Analytics route `/analytics`.
- Analytics domain Phase 8.
- Custom date picker atau rentang tanggal manual.
- Widget drag and drop, reorder, resize, visibility toggle, atau editor layout.
- Chart palette editor di ThemeCustomizer.
- Export CSV, PDF, atau file.
- Real API, database, analytics backend, atau streaming.
- Data persistence dashboard.
- Route per preset.
- Embedding chart di luar dashboard.
- RTL, component test, Playwright, atau E2E baru.
- Mengubah visual app shell di luar content dashboard.

---

## 3. Baseline Codebase

| Item               | Kondisi                                             |
| ------------------ | --------------------------------------------------- |
| Dashboard route    | Placeholder Phase 6                                 |
| Auth               | Phase 5 authenticated, `dashboard.read`             |
| Module registry    | 11 module, dashboard enabled                        |
| Widget registry    | 10 widget definition, belum dirender                |
| Dashboard preset   | 6 preset, metadata widget, belum ada data           |
| Preset type        | `defaultDateRange: string`, belum typed range       |
| AppConfig          | Static, default `general-business`                  |
| MockDatabase       | Users, roles, notifications, audit logs             |
| Analytics data     | Belum ada                                           |
| Chart library      | Belum terpasang                                     |
| Chart color tokens | `--chart-1` sampai `--chart-5`, masih neutral       |
| Shared table       | Table primitive tersedia                            |
| Shared card        | Card primitive tersedia                             |
| Feedback           | `EmptyState`, `ErrorState`, `LoadingState` tersedia |
| Test               | Vitest 136 unit/integration, environment node       |

Aturan baseline:

- Phase 2 design token, Phase 3 shell, Phase 4 data layer, dan Phase 5 auth dipertahankan.
- Dashboard tetap berada di dalam `CompositionProvider` dan `AppShell`.
- Tidak menambah dependency UI baru selain Recharts dan `react-is`.
- Tidak memakai RHF, TanStack Table, Motion, atau chart library kedua.
- Semua data dashboard adalah demo dan diberi label.
- Dashboard tidak membaca fixture langsung dari component.

---

## 4. Architecture Overview

### 4.1. Runtime Composition

```text
app/(dashboard)/dashboard/page.tsx
└── Suspense
    └── DashboardOverview (client)
        ├── DashboardHeader
        │   ├── PresetSelector
        │   └── DateRangeControl
        ├── DashboardSkeleton
        ├── DashboardStatePanel
        └── DashboardWidgetGrid
            └── DashboardWidget
                ├── MetricOverviewWidget
                ├── LineTrendWidget
                ├── AreaTrendWidget
                ├── BarComparisonWidget
                ├── DonutDistributionWidget
                ├── ActivityFeedWidget
                ├── RecentRecordsWidget
                ├── ProgressListWidget
                ├── QuickActionsWidget
                └── DeadlineListWidget
```

Dashboard tetap berada di bawah:

```text
AuthGuard
└── ModuleAccessGuard
    └── CompositionProvider
        └── AppShell
            └── DashboardPage
```

### 4.2. Data Flow

```text
APP_CONFIG.dashboardPreset
  + localStorage preset preference
  -> DashboardPreferences
  -> DashboardRange
  -> DashboardService.getDashboard()
  -> DashboardRepository
  -> DashboardFixture
  -> DashboardResult
  -> DashboardSnapshot
  -> DashboardWidgetView[]
  -> DashboardWidgetGrid
```

Aturan:

- Component tidak mengimpor fixture.
- Service adalah satu-satunya pintu data dashboard.
- Repository contract siap diganti API pada phase backend.
- Dashboard tidak memakai mutable MockDatabase.
- Preset preference hanya di localStorage, bukan di AppConfig.
- Date range hanya state React.
- Query QA hanya untuk preview state.

### 4.3. Factory

File: `composition/dashboard.ts`

```ts
export function createDashboardService(): DashboardService
```

- Membuat `MockDashboardRepository`.
- Tidak masuk `AppContainer`.
- Dibuat sekali di `useDashboardData` dengan `React.useState`.
- Test membuat service dengan repository palsu.

---

## 5. Data Contracts

File: `features/dashboard/types/dashboard.types.ts`

### 5.1. Range & State

```ts
export type DashboardRange = 7 | 14 | 30 | 90

export const DASHBOARD_RANGES = [7, 14, 30, 90] as const

export type DashboardPreviewState = "empty" | "error"

export type DashboardResultStatus = "ready" | "empty" | "error"
```

### 5.2. Metric Keys

```ts
export type DashboardMetricKey =
  | "revenue"
  | "activeUsers"
  | "openTasks"
  | "conversionRate"
  | "mrr"
  | "arr"
  | "activeSubscriptions"
  | "churnRate"
  | "orders"
  | "averageOrderValue"
  | "cashBalance"
  | "income"
  | "expenses"
  | "netProfit"
  | "cashFlow"
  | "activeProjects"
  | "onTimeRate"
  | "overdueTasks"
  | "pipelineValue"
  | "leads"
  | "customers"
```

### 5.3. Metric Config & Value

```ts
export type DashboardMetricFormat = "currency" | "number" | "percent"

export type DashboardMetricAggregation = "sum" | "average" | "latest"

export type DashboardGoodDirection = "up" | "down" | "neutral"

export interface DashboardMetricConfig {
  key: DashboardMetricKey
  label: string
  format: DashboardMetricFormat
  aggregation: DashboardMetricAggregation
  goodDirection: DashboardGoodDirection
  emphasis: "primary" | "secondary"
}

export interface DashboardMetricValue {
  key: DashboardMetricKey
  label: string
  format: DashboardMetricFormat
  goodDirection: DashboardGoodDirection
  emphasis: "primary" | "secondary"
  value: number
  previousValue: number
  changePercent: number | null
  comparisonLabel: string
}
```

Aturan:

- Setiap preset memiliki tepat 4 metric config: 1 `primary`, 3 `secondary`.
- `changePercent` null jika `previousValue` sama dengan 0.
- `comparisonLabel` contoh: `vs previous 30 days`.
- Metric chart-only boleh ada di fixture tetapi tidak masuk daftar KPI.

### 5.4. Date Period

```ts
export interface DashboardPeriod {
  range: DashboardRange
  rangeLabel: string
  from: string
  to: string
  previousFrom: string
  previousTo: string
}
```

- `from`, `to`, `previousFrom`, `previousTo` memakai format `YYYY-MM-DD`.
- `to` dan `previousTo` inklusif.
- `previousTo` adalah satu hari sebelum `from`.
- Panjang periode current dan previous sama.

### 5.5. Chart Data

```ts
export interface DashboardTrendPoint {
  date: string
  current: number
  previous: number
}

export interface DashboardTrendData {
  metricKey: DashboardMetricKey
  seriesLabel: string
  format: DashboardMetricFormat
  points: DashboardTrendPoint[]
  currentValue: number
  previousValue: number
  changePercent: number | null
}

export interface DashboardCategoryComparison {
  label: string
  current: number
  previous: number
}

export interface DashboardDistributionSegment {
  label: string
  value: number
}
```

### 5.6. Activity, Record, Progress, Deadline

```ts
export interface DashboardActivityItem {
  id: string
  actorName: string
  action: string
  target: string
  createdAt: string
}

export type DashboardRecordColumnKey =
  "name" | "status" | "date" | "amount" | "category" | "stage" | "owner"

export type DashboardRecordValueFormat =
  "text" | "status" | "date" | "currency" | "number"

export interface DashboardRecordColumn {
  key: DashboardRecordColumnKey
  label: string
  format: DashboardRecordValueFormat
}

export interface DashboardRecordRow {
  id: string
  values: Partial<Record<DashboardRecordColumnKey, string | number>>
}

export interface DashboardProgressItem {
  id: string
  label: string
  detail?: string
  value: number
  max: number
}

export type DashboardDeadlineStatus = "on-track" | "at-risk" | "overdue"

export interface DashboardDeadlineItem {
  id: string
  title: string
  context: string
  dueDate: string
  status: DashboardDeadlineStatus
}
```

Aturan record:

- Column key harus unik dalam satu preset.
- Semua row boleh memiliki nilai parsial.
- Value formatter mengikuti `format`.
- Recent records menampilkan maksimal 5 row terbaru.
- Activity menampilkan maksimal 6 item terbaru.
- Deadline menampilkan maksimal 5 item, diurutkan berdasarkan due date.
- Progress menampilkan maksimal 4 item sesuai urutan fixture.

### 5.7. Widget Config

`composition/presets/preset.types.ts` diperluas:

```ts
export interface DashboardWidgetConfig {
  widgetId: WidgetId
  title: string
  description?: string
  size: "small" | "medium" | "large"
  order: number
  visible: boolean
}
```

- `title` dan `description` berasal dari preset, bukan hardcoded di widget.
- `order` menentukan urutan render.
- `visible: false` tidak dirender.
- Widget ID harus unik dalam satu preset.
- `widgetId` harus terdaftar di `WIDGET_REGISTRY`.

### 5.8. Preset Config

```ts
export interface DashboardChartMetricConfig {
  metricKey: DashboardMetricKey
  label: string
  format: DashboardMetricFormat
  aggregation: DashboardMetricAggregation
  goodDirection: DashboardGoodDirection
}

export interface DashboardPresetCharts {
  line?: DashboardChartMetricConfig
  area?: DashboardChartMetricConfig
  barCategorySet?: string
  barFormat?: DashboardMetricFormat
  barAggregation?: "sum" | "latest"
  donutCategorySet?: string
  donutAggregation?: "sum" | "latest"
}

export interface DashboardRecordViewConfig {
  title: string
  description?: string
  columns: DashboardRecordColumn[]
}

export interface DashboardPreset {
  id: DashboardPresetId
  name: string
  description: string
  defaultRange: DashboardRange
  widgets: DashboardWidgetConfig[]
  metrics: DashboardMetricConfig[]
  charts: DashboardPresetCharts
  recordView?: DashboardRecordViewConfig
  quickActions?: ModuleId[]
}
```

Perubahan dari Phase 5:

- `defaultDateRange: string` diganti `defaultRange: DashboardRange`.
- Tambah `metrics`, `charts`, `recordView`, dan `quickActions`.
- Existing field `widgets` dipertahankan dengan title/description/size/order.
- `visible` tetap tersedia, semua preset default `true`.

### 5.9. Widget View Union

```ts
export type DashboardWidgetView =
  | {
      kind: "metric"
      config: DashboardWidgetConfig
      data: { metrics: DashboardMetricValue[] }
    }
  | {
      kind: "line"
      config: DashboardWidgetConfig
      data: DashboardTrendData
    }
  | {
      kind: "area"
      config: DashboardWidgetConfig
      data: DashboardTrendData
    }
  | {
      kind: "bar"
      config: DashboardWidgetConfig
      data: {
        categories: DashboardCategoryComparison[]
        format: DashboardMetricFormat
      }
    }
  | {
      kind: "donut"
      config: DashboardWidgetConfig
      data: { segments: DashboardDistributionSegment[]; total: number }
    }
  | {
      kind: "activity"
      config: DashboardWidgetConfig
      data: { items: DashboardActivityItem[] }
    }
  | {
      kind: "table"
      config: DashboardWidgetConfig
      data: {
        columns: DashboardRecordColumn[]
        rows: DashboardRecordRow[]
      }
    }
  | {
      kind: "progress"
      config: DashboardWidgetConfig
      data: { items: DashboardProgressItem[] }
    }
  | {
      kind: "actions"
      config: DashboardWidgetConfig
      data: { moduleIds: ModuleId[] }
    }
  | {
      kind: "deadline"
      config: DashboardWidgetConfig
      data: { items: DashboardDeadlineItem[] }
    }
```

### 5.10. Snapshot & Result

```ts
export interface DashboardSnapshot {
  preset: DashboardPreset
  period: DashboardPeriod
  asOf: string
  widgets: DashboardWidgetView[]
}

export type DashboardResult =
  | { status: "ready"; snapshot: DashboardSnapshot }
  | { status: "empty"; preset: DashboardPreset; period: DashboardPeriod }
  | { status: "error"; message: string; retryable: true }

export interface DashboardQuery {
  presetId: DashboardPresetId
  range: DashboardRange
  previewState?: DashboardPreviewState
}
```

Aturan:

- `snapshot.widgets` hanya berisi widget `visible` dan sudah diurutkan.
- `empty` tetap membawa preset dan period agar header dan controls tetap stabil.
- `error` tidak membawa stack trace atau detail internal.
- `asOf` berasal dari fixture, bukan `Date.now()`.

---

## 6. Mock Fixture & Determinism

### 6.1. File

- Fixture: `infrastructure/mock/datasets/dashboard.mock.ts`
- Repository: `infrastructure/repositories/mock/dashboard.mock-repository.ts`

### 6.2. Types

```ts
export interface DashboardMetricDay {
  date: string
  values: Partial<Record<DashboardMetricKey, number>>
}

export interface DashboardCategoryDay {
  date: string
  values: Record<string, number>
}

export interface DashboardCategorySet {
  id: string
  categories: string[]
  days: DashboardCategoryDay[]
}

export interface DashboardFixture {
  presetId: DashboardPresetId
  asOf: string
  metricDays: DashboardMetricDay[]
  categorySets: DashboardCategorySet[]
  activities: DashboardActivityItem[]
  records: DashboardRecordRow[]
  progress: DashboardProgressItem[]
  deadlines: DashboardDeadlineItem[]
}
```

### 6.3. Determinism Rules

- `asOf` memakai `DEMO_NOW` dari `infrastructure/mock/datasets/shared.ts`.
- Fixture berisi 180 hari: 90 hari current maksimum dan 90 hari previous.
- Generator tidak memakai `Math.random`, `Date.now`, locale, atau timezone lokal.
- Angka dihasilkan dari formula deterministik berbasis index hari dan preset.
- Semua nilai metric non-negatif, kecuali `cashFlow` yang boleh positif.
- Category value non-negatif.
- Tanggal memakai UTC date-only.
- Fixture generator mengembalikan data baru setiap call atau data read-only yang tidak dimutasi.
- Test memastikan dua pemanggilan menghasilkan nilai yang sama.

### 6.4. Data Volume

| Data           | Jumlah                |
| -------------- | --------------------- |
| Metric days    | 180 per preset        |
| Category sets  | 1 sampai 2 per preset |
| Category days  | 180 per category set  |
| Activities     | 28 item               |
| Records        | 24 item               |
| Progress items | 4 sampai 5 item       |
| Deadline items | 5 item                |

Semua data adalah demo. UI wajib menampilkan label `Demo data`.

### 6.5. Fixture Validation

Test memastikan:

- Setiap preset punya 180 metric days.
- Chart metric key tersedia di metric days.
- Chart category set tersedia.
- Semua record column key punya formatter.
- Semua quick action module ID valid.
- Semua tanggal valid `YYYY-MM-DD`.
- Tidak ada nilai `NaN`, `Infinity`, atau negatif yang tidak diizinkan.

---

## 7. Date Range & Comparison

### 7.1. Options

```ts
export const DASHBOARD_RANGES = [7, 14, 30, 90] as const
```

Label:

| Range | Label        | Tombol |
| ----- | ------------ | ------ |
| 7     | Last 7 days  | `7D`   |
| 14    | Last 14 days | `14D`  |
| 30    | Last 30 days | `30D`  |
| 90    | Last 90 days | `90D`  |

### 7.2. Window Calculation

Untuk `asOf = 2026-12-08` dan `range = 30`:

```text
from          = 2026-11-09
to            = 2026-12-08
previousFrom  = 2026-10-10
previousTo    = 2026-11-08
```

Aturan:

- `from` dan `to` inklusif.
- `previousTo = from - 1 day`.
- `previousFrom = previousTo - (range - 1) days`.
- Perhitungan memakai UTC.
- Range 90 membutuhkan 180 hari fixture.
- Default range berasal dari preset aktif.
- Mengganti preset mereset range ke `preset.defaultRange`.
- Range tidak disimpan di localStorage.
- Reload mengembalikan range ke default preset.
- Custom date range tidak disediakan Phase 6.

### 7.3. Filter Semantics

| Data          | Filter                                        |
| ------------- | --------------------------------------------- |
| KPI           | Current range dan previous range              |
| Line/area     | Satu point per hari pada current dan previous |
| Bar           | Total current dan previous per kategori       |
| Donut         | Total current per kategori                    |
| Activity      | `createdAt` dalam current range               |
| Records       | `date` dalam current range                    |
| Progress      | Snapshot current, tidak difilter              |
| Deadline      | Snapshot current, tidak difilter              |
| Quick actions | Tidak difilter oleh date range                |

### 7.4. Comparison

- Comparison selalu periode sebelumnya dengan panjang sama.
- `changePercent = ((current - previous) / previous) * 100`.
- Jika previous 0, `changePercent = null` dan UI menampilkan `No prior data`.
- Arah baik mengikuti `goodDirection`:
  - `up`: naik dianggap positif.
  - `down`: turun dianggap positif.
  - `neutral`: tidak memakai warna success/destructive.
- Trend wajib punya teks, bukan hanya warna atau ikon.

---

## 8. Preset Configuration

### 8.1. Default Range per Preset

| Preset             | Default range |
| ------------------ | ------------- |
| General Business   | 30            |
| SaaS               | 30            |
| E-commerce         | 30            |
| Finance            | 90            |
| Project Management | 14            |
| CRM                | 30            |

### 8.2. Metric Matrix

| Preset             | Primary         | Secondary 1  | Secondary 2   | Secondary 3     |
| ------------------ | --------------- | ------------ | ------------- | --------------- |
| General Business   | Revenue         | Active users | Open tasks    | Conversion rate |
| SaaS               | MRR             | ARR          | Subscriptions | Churn rate      |
| E-commerce         | Revenue         | Orders       | AOV           | Conversion rate |
| Finance            | Cash balance    | Income       | Expenses      | Net profit      |
| Project Management | Active projects | Open tasks   | On-time rate  | Overdue tasks   |
| CRM                | Pipeline value  | Leads        | Customers     | Conversion rate |

Aggregation dan arah baik:

| Metric          | Aggregation | Good direction | Format   |
| --------------- | ----------- | -------------- | -------- |
| Revenue         | sum         | up             | currency |
| Active users    | latest      | up             | number   |
| Open tasks      | latest      | down           | number   |
| Conversion rate | average     | up             | percent  |
| MRR             | latest      | up             | currency |
| ARR             | latest      | up             | currency |
| Subscriptions   | latest      | up             | number   |
| Churn rate      | average     | down           | percent  |
| Orders          | sum         | up             | number   |
| AOV             | average     | up             | currency |
| Cash balance    | latest      | up             | currency |
| Income          | sum         | up             | currency |
| Expenses        | sum         | down           | currency |
| Net profit      | sum         | up             | currency |
| Cash flow       | sum         | up             | currency |
| Active projects | latest      | up             | number   |
| On-time rate    | average     | up             | percent  |
| Overdue tasks   | latest      | down           | number   |
| Pipeline value  | latest      | up             | currency |
| Leads           | sum         | up             | number   |
| Customers       | latest      | up             | number   |

### 8.3. Widget Matrix

| Preset             | Widgets                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------- |
| General Business   | metric-overview, line-trend, activity-feed, recent-records, progress-list, quick-actions |
| SaaS               | metric-overview, line-trend, donut-distribution, activity-feed, progress-list            |
| E-commerce         | metric-overview, bar-comparison, donut-distribution, recent-records, activity-feed       |
| Finance            | metric-overview, area-trend, bar-comparison, recent-records, progress-list               |
| Project Management | metric-overview, progress-list, deadline-list, activity-feed, bar-comparison             |
| CRM                | metric-overview, line-trend, bar-comparison, activity-feed, recent-records               |

Aturan:

- General Business memiliki 6 widget.
- Preset lain memiliki 5 widget.
- Seluruh 10 widget kind muncul minimal sekali across 6 preset.
- `quick-actions` hanya berada di General Business.
- `deadline-list` hanya berada di Project Management.
- Tidak ada preset yang memakai widget ID dua kali.

### 8.4. Widget Title & Size

| Preset             | Widget             | Title                 | Size   |
| ------------------ | ------------------ | --------------------- | ------ |
| General Business   | metric-overview    | Business pulse        | large  |
| General Business   | line-trend         | Revenue trend         | large  |
| General Business   | activity-feed      | Team activity         | medium |
| General Business   | recent-records     | Recent accounts       | medium |
| General Business   | progress-list      | Operating plan        | medium |
| General Business   | quick-actions      | Quick actions         | medium |
| SaaS               | metric-overview    | Subscription health   | large  |
| SaaS               | line-trend         | MRR trend             | large  |
| SaaS               | donut-distribution | Plan mix              | medium |
| SaaS               | activity-feed      | Account activity      | medium |
| SaaS               | progress-list      | Onboarding completion | large  |
| E-commerce         | metric-overview    | Store performance     | large  |
| E-commerce         | bar-comparison     | Sales by category     | medium |
| E-commerce         | donut-distribution | Order channels        | medium |
| E-commerce         | recent-records     | Recent orders         | medium |
| E-commerce         | activity-feed      | Store activity        | medium |
| Finance            | metric-overview    | Financial position    | large  |
| Finance            | area-trend         | Net cash flow         | large  |
| Finance            | bar-comparison     | Income vs expenses    | medium |
| Finance            | recent-records     | Recent transactions   | medium |
| Finance            | progress-list      | Budget usage          | large  |
| Project Management | metric-overview    | Delivery pulse        | large  |
| Project Management | progress-list      | Project progress      | medium |
| Project Management | deadline-list      | Upcoming deadlines    | medium |
| Project Management | activity-feed      | Team activity         | medium |
| Project Management | bar-comparison     | Tasks by status       | medium |
| CRM                | metric-overview    | Pipeline health       | large  |
| CRM                | line-trend         | Lead trend            | large  |
| CRM                | bar-comparison     | Pipeline by stage     | medium |
| CRM                | activity-feed      | Follow-up activity    | medium |
| CRM                | recent-records     | Recent deals          | large  |

### 8.5. Record Views

| Preset           | Title               | Columns                       |
| ---------------- | ------------------- | ----------------------------- |
| General Business | Recent accounts     | Account, Status, Updated      |
| E-commerce       | Recent orders       | Order, Status, Amount         |
| Finance          | Recent transactions | Transaction, Category, Amount |
| CRM              | Recent deals        | Lead, Stage, Value            |

Semua record row wajib memiliki nilai `date` untuk filter range, meskipun kolom `date` tidak ditampilkan.

Column mapping:

- Account/Order/Transaction/Lead: `name`, text.
- Status: `status`, status.
- Updated: `date`, date.
- Amount/Value: `amount`, currency.
- Category: `category`, text.
- Stage: `stage`, text.

### 8.6. Chart Config

| Preset             | Line metric | Area metric | Bar category set | Donut category set |
| ------------------ | ----------- | ----------- | ---------------- | ------------------ |
| General Business   | revenue     | -           | -                | -                  |
| SaaS               | mrr         | -           | -                | planMix            |
| E-commerce         | -           | -           | salesByCategory  | orderChannels      |
| Finance            | -           | cashFlow    | incomeVsExpenses | -                  |
| Project Management | -           | -           | tasksByStatus    | -                  |
| CRM                | leads       | -           | pipelineByStage  | -                  |

Chart metric config memakai label, format, aggregation, dan good direction yang sama dengan tabel metric. `cashFlow` adalah metric chart-only dengan format currency, aggregation sum, dan good direction up.

Bar dan donut memiliki `barFormat`, `barAggregation`, dan `donutAggregation`. Preset Finance, E-commerce, dan CRM memakai currency. Project Management memakai number dan aggregation latest. SaaS plan mix memakai latest. E-commerce order channels memakai sum.

Category sets:

| Set              | Categories                                   |
| ---------------- | -------------------------------------------- |
| planMix          | Starter, Growth, Scale, Enterprise           |
| salesByCategory  | Apparel, Home, Electronics, Beauty, Outdoors |
| orderChannels    | Direct, Marketplace, Social, Referral        |
| incomeVsExpenses | Income, Expenses                             |
| tasksByStatus    | Backlog, In progress, Review, Done           |
| pipelineByStage  | New, Qualified, Proposal, Negotiation, Won   |

### 8.7. Quick Actions

General Business:

```ts
quickActions: ["users", "reports", "files", "settings"]
```

Aturan:

- Label, description, icon, href, dan permission berasal dari `MODULE_REGISTRY`.
- Quick action hanya dirender jika module enabled dan permission terpenuhi.
- Jika tidak ada action yang diizinkan, widget menampilkan empty state.
- Tidak ada action dummy.

### 8.8. Validation Preset

- Tepat 1 primary metric.
- Tepat 4 total metric.
- Metric key unik.
- Widget ID unik.
- Semua widget ID terdaftar.
- Line widget wajib punya `charts.line`.
- Area widget wajib punya `charts.area`.
- Chart metric key wajib tersedia di fixture.
- Chart label, format, aggregation, dan good direction wajib valid.
- Bar widget wajib punya `charts.barCategorySet`.
- Donut widget wajib punya `charts.donutCategorySet`.
- Table widget wajib punya `recordView`.
- Action widget wajib punya `quickActions`.
- Record columns unik.
- Default range valid.
- Semua preset memiliki widget metric-overview.

---

## 9. Widget Configuration & Registry

File: `composition/registries/widget.registry.ts`

Existing contract dipertahankan:

```ts
export interface WidgetDefinition {
  id: WidgetId
  name: string
  kind: WidgetKind
  defaultSize: "small" | "medium" | "large"
  requiredPermissions?: Permission[]
}
```

Phase 6 rules:

- Registry tidak menyimpan data.
- Registry tidak menyimpan title preset.
- Registry hanya memetakan kind ke renderer terkontrol.
- Jangan dynamic import component dari string arbitrer.
- Widget definition `requiredPermissions` difilter dengan `hasAllPermissions`.
- Widget tanpa permission tetap mengikuti module guard `dashboard.read`.

Renderer mapping:

| Kind     | Component                 |
| -------- | ------------------------- |
| metric   | `MetricOverviewWidget`    |
| line     | `LineTrendWidget`         |
| area     | `AreaTrendWidget`         |
| bar      | `BarComparisonWidget`     |
| donut    | `DonutDistributionWidget` |
| activity | `ActivityFeedWidget`      |
| table    | `RecentRecordsWidget`     |
| progress | `ProgressListWidget`      |
| actions  | `QuickActionsWidget`      |
| deadline | `DeadlineListWidget`      |

Tidak ada `default` fallback yang merender component arbitrer. Kind tidak dikenal menghasilkan `null` dan test gagal.

---

## 10. Dashboard Service

### 10.1. Repository Contract

File: `features/dashboard/repositories/dashboard.repository.ts`

```ts
export interface DashboardRepository {
  getFixture(presetId: DashboardPresetId): Promise<DashboardFixture>
}
```

Repository read-only:

- Tidak ada create, update, delete.
- Tidak memakai persistence.
- Tidak mengakses MockDatabase.
- Boleh mengembalikan fixture yang di-clone.

### 10.2. Mock Repository

File: `infrastructure/repositories/mock/dashboard.mock-repository.ts`

- Mengimpor `createDashboardFixture`.
- Memvalidasi preset ID.
- Mengembalikan `DashboardFixture`.
- Tidak melakukan filtering.

### 10.3. Service Contract

File: `features/dashboard/services/dashboard.service.ts`

```ts
export class DashboardService {
  constructor(private readonly repository: DashboardRepository) {}

  async getDashboard(query: DashboardQuery): Promise<DashboardResult>
}
```

### 10.4. Service Behavior

1. Resolve preset dari `getDashboardPreset(query.presetId)`.
2. Jika preset tidak ada, return error result.
3. Jika `previewState === "error"`, return error result tanpa memanggil repository.
4. Jika `previewState === "empty"`, return empty result.
5. Ambil fixture dari repository.
6. Hitung period current dan previous dari `fixture.asOf`.
7. Filter dan agregasi metric.
8. Hitung chart current dan previous.
9. Filter activity dan records. Activity memakai `createdAt`. Record memakai `values.date`, yang wajib ada pada semua record view.
10. Ambil progress, deadline, dan quick actions config.
11. Bangun widget view sesuai urutan preset.
12. Return ready result.

Error handling:

- Repository throw ditangkap.
- Error result message: `Dashboard data could not be loaded.`
- Tidak membocorkan stack trace.
- `retryable: true`.

### 10.5. Metric Aggregation

```ts
function aggregateMetric(
  days: DashboardMetricDay[],
  key: DashboardMetricKey,
  aggregation: DashboardMetricAggregation
): number
```

- `sum`: jumlah semua nilai.
- `average`: rata-rata nilai non-null.
- `latest`: nilai pada hari terakhir.
- Jika tidak ada nilai, return 0.
- Current dan previous memakai fungsi yang sama.
- `changePercent` dihitung setelah kedua nilai tersedia.

### 10.6. Chart Series

- Line dan area memakai metric days current dan previous.
- Jumlah point current dan previous sama dengan range.
- Point di-align berdasarkan index hari, bukan tanggal absolut.
- `currentValue`/`previousValue` memakai aggregation dari `charts.line` atau `charts.area`, bukan selalu sum.
- Bar memakai total kategori current dan previous.
- Donut memakai total kategori current.
- Chart kosong jika semua nilai 0 atau data tidak tersedia.

### 10.7. Quick Actions

Service mengembalikan `moduleIds` dari preset. Filtering permission dilakukan di widget karena membutuhkan `AuthUser`.

### 10.8. Testability

Service menerima repository palsu. Test dapat:

- Melempar error.
- Mengembalikan fixture kosong.
- Memakai asOf tetap.
- Memeriksa query range.

---

## 11. Dashboard State & Preferences

### 11.1. Preset Storage

File: `features/dashboard/utils/preset-preference.ts`

```ts
export const DASHBOARD_PRESET_STORAGE_KEY = "uad-dashboard-preset-v1"

export function readStoredDashboardPreset(
  storage?: StorageLike
): DashboardPresetId | null

export function writeStoredDashboardPreset(
  presetId: DashboardPresetId,
  storage?: StorageLike
): void

export function clearStoredDashboardPreset(storage?: StorageLike): void
```

Aturan:

- Nilai divalidasi dengan `z.enum` berisi 6 preset ID.
- Invalid value dihapus.
- Storage error tidak boleh memblokir dashboard.
- Write error diabaikan.
- Tidak menyimpan date range.

### 11.2. Preferences Hook

File: `features/dashboard/hooks/use-dashboard-preferences.ts`

State:

```ts
{
  presetId: DashboardPresetId
  range: DashboardRange
  preset: DashboardPreset
  isReady: boolean
  setPreset: (id: DashboardPresetId) => void
  setRange: (range: DashboardRange) => void
}
```

Behavior:

- Initial preset: `APP_CONFIG.dashboardPreset`.
- Initial range: default range preset initial.
- Setelah mount, baca localStorage.
- Jika stored preset valid, pakai dan set range ke default preset tersebut.
- Jika tidak valid, pakai AppConfig default.
- `isReady` false sampai preference selesai dibaca.
- `setPreset` mengganti preset, reset range ke `defaultRange`, dan menyimpan localStorage.
- `setRange` hanya mengubah state.
- Reload selalu mengembalikan range ke default preset.
- Ganti preset selalu mereset range.

### 11.3. Data Hook

File: `features/dashboard/hooks/use-dashboard-data.ts`

```ts
export function useDashboardData({
  presetId,
  range,
  previewState,
}: {
  presetId: DashboardPresetId
  range: DashboardRange
  previewState?: DashboardPreviewState
}): {
  result: DashboardResult | null
  isLoading: boolean
  error: string | null
  retry: () => void
}
```

Behavior:

- Service dibuat sekali dengan `React.useState`.
- Effect berjalan saat preset/range/previewState/retry berubah.
- Set loading true.
- Abort stale response dengan cancellation flag.
- Service result menjadi state.
- Error tak terduga menjadi error result.
- Retry increment nonce.
- Tidak memakai artificial delay.
- Effect cleanup membatalkan update stale.

### 11.4. Preview State

Query:

- `?state=empty`
- `?state=error`

Aturan:

- Nilai lain diabaikan.
- Query hanya mengatur state awal.
- Retry menghapus override lokal dan memuat data live.
- Query tidak mengubah preset atau date range.
- Query tidak ditampilkan sebagai kontrol UI.
- `?state` hanya untuk QA dan dokumentasi, bukan fitur end user.

---

## 12. Page Composition & Layout

### 12.1. Route

File: `app/(dashboard)/dashboard/page.tsx`

```tsx
export const metadata: Metadata = {
  title: "Dashboard | Universal Admin Dashboard",
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardOverview />
    </Suspense>
  )
}
```

Alasan Suspense:

- `DashboardOverview` memakai `useSearchParams` untuk QA state.
- Build Next 16 tetap valid.
- Skeleton menjadi fallback awal.

### 12.2. Page Structure

```text
DashboardOverview
├── DashboardHeader
│   ├── Page title + preset description + Demo data badge
│   ├── PresetSelector
│   ├── DateRangeControl
│   └── PeriodSummary
├── DashboardSkeleton (saat preferences belum siap)
├── DashboardStatePanel (empty/error)
└── DashboardWidgetGrid
```

### 12.3. Header

- H1: `Dashboard`.
- Description: `${preset.name}. ${preset.description}`.
- Badge: `Demo data`.
- Controls:
  - `PresetSelector` dengan label `Preset` dan helper `Preview only`.
  - `DateRangeControl` dengan label `Date range`.
  - `PeriodSummary` misalnya `Nov 9 - Dec 8, 2026`.
- Mobile:
  - Title full width.
  - Controls stack.
  - Date range grid 4 kolom.
  - Preset selector full width.
- Desktop:
  - Title kiri.
  - Controls kanan, wrap jika perlu.
- Tidak ada tombol refresh manual di Phase 6.
- Tidak ada tombol export.

### 12.4. Widget Grid

- 12-column CSS grid di desktop.
- 2-column grid di tablet.
- 1-column grid di mobile.
- Gap 16px mobile, 20px desktop.
- Mengikuti urutan `order`.
- `visible: false` tidak dirender.
- Span size:

| Size   | Mobile | Tablet | Desktop |
| ------ | ------ | ------ | ------- |
| small  | 12     | 6      | 3       |
| medium | 12     | 6      | 6       |
| large  | 12     | 12     | 12      |

- Tidak memakai `grid-auto-flow: dense` karena dapat mengacaukan urutan baca.
- Jika ada sisa kolom, lebih baik whitespace daripada widget dipindah dari urutan.
- Widget grid tidak membuat horizontal overflow.

### 12.5. Widget Surface

Dua frame yang dipakai:

```text
Chart widget
ChartCard
├── Header: h2 title, optional description, summary sr-only
├── Chart content
└── Empty state

Non-chart widget
DashboardWidgetFrame
├── Header: h2 title, optional description
├── Content
└── Empty state
```

Aturan:

- Chart widget memakai `ChartCard` sebagai frame. Jangan membungkusnya lagi dengan `DashboardWidgetFrame`.
- Non-chart widget memakai `DashboardWidgetFrame`.
- Keduanya memakai surface, border, radius, dan spacing yang sama.
- Surface memakai border tipis, radius dari token, background card.
- Tidak memakai shadow besar.
- Header widget menggunakan h2 tepat satu kali.
- Title tidak diulang di dalam chart atau tabel.
- Widget action hanya jika ada action nyata.

---

## 13. Shared Data Display Components

Folder: `components/data-display/`

### 13.1. MetricCard

File: `components/data-display/metric-card.tsx`

Props:

```ts
interface MetricCardProps {
  label: string
  value: string
  change?: number | null
  changeLabel?: string
  goodDirection?: "up" | "down" | "neutral"
  emphasis?: "primary" | "secondary"
  className?: string
}
```

Aturan:

- Primary memakai tipografi besar.
- Secondary lebih ringkas.
- Perubahan menampilkan teks dan ikon.
- Warna success/destructive tidak menjadi satu-satunya penanda.
- `change === null` menampilkan `No prior data`.
- Nilai sudah diformat oleh caller.

### 13.2. ChartCard

File: `components/data-display/chart-card.tsx`

Props:

```ts
interface ChartCardProps {
  title: string
  description?: string
  summary: string
  children: React.ReactNode
  className?: string
}
```

Aturan:

- H2 title.
- Summary untuk screen reader.
- Children chart.
- Chart card tidak memiliki caption visual yang menjelaskan gambar.
- Tidak ada action dummy.

### 13.3. ActivityFeed

File: `components/data-display/activity-feed.tsx`

Props:

```ts
items: Array<{
  id: string
  actorName: string
  action: string
  target: string
  createdAt: string
}>
```

Aturan:

- List semantic.
- Inisial actor, bukan foto.
- `<time dateTime>`.
- Maksimal mengikuti data dari service.
- Empty state dari parent.

### 13.4. RecordList

File: `components/data-display/record-list.tsx`

Props:

```ts
columns: DashboardRecordColumn[]
rows: DashboardRecordRow[]
caption: string
```

Aturan:

- Table pada layar `sm` ke atas.
- List stacked pada mobile.
- Status memakai teks + badge.
- Jangan memakai horizontal scroll untuk record dashboard.
- Format currency dan date memakai utility dashboard.

### 13.5. ProgressList

File: `components/data-display/progress-list.tsx`

Props:

```ts
items: DashboardProgressItem[]
```

Aturan:

- Bar visual dan label nilai.
- `role="progressbar"` dengan `aria-valuemin`, `aria-valuemax`, `aria-valuenow`.
- Tidak mengandalkan warna bar saja.
- Value dihitung `clamp(0, max)`.

---

## 14. Chart System

### 14.1. Dependency

Tambahkan:

```json
{
  "recharts": "^3.11.3",
  "react-is": "19.3.1"
}
```

Alasan:

- Recharts 3 mendukung React 19.
- `react-is` harus cocok dengan React 19.3.1.
- Tidak ada dependency chart lain.

### 14.2. Chart Rules

- Recharts 3 `ResponsiveContainer` dipakai untuk mengikuti container. Prop `responsive` tidak dipakai karena tidak menghasilkan SVG pada wrapper ini.
- `accessibilityLayer` aktif secara default dan tidak dimatikan.
- Setiap chart punya `title`.
- Animasi chart `isAnimationActive={false}`.
- Wrapper chart memiliki tinggi yang stabil.
- Gridline hanya horizontal.
- Axis line dan tick line dimatikan.
- X axis label disederhanakan.
- Y axis label ringkas.
- Tooltip kustom memakai token popover.
- Legend hanya jika ada lebih dari satu series atau kategori.
- Tidak ada gradient dekoratif, 3D, glow, atau shadow berlebih.
- Chart kosong menampilkan empty state, bukan area kosong.

### 14.3. Line Chart

- Current series: chart-1, solid, stroke width 2.
- Previous series: chart-2, dashed, stroke width 1.5.
- `type="monotone"`.
- Dot tidak ditampilkan.
- Tooltip menampilkan tanggal, current, previous.
- Summary screen reader menampilkan total current, previous, dan perubahan.

### 14.4. Area Chart

- Current series chart-1.
- Fill solid dengan opacity 0.12.
- Stroke width 2.
- Tanpa gradient.
- Previous series tidak wajib pada area chart.
- Summary tetap menampilkan perbandingan.

### 14.5. Bar Chart

- Dua series: current dan previous.
- Category current memakai chart-1.
- Category previous memakai chart-2.
- Sudut bar kecil, maksimal 2px.
- Legend menunjukkan label current/previous.
- Tooltip menampilkan perbandingan.
- Angka axis memakai compact number.

### 14.6. Donut Chart

- Inner radius 58%, outer radius 88%.
- Padding angle 2 derajat.
- Segmen memakai chart-1 sampai chart-5 secara berurutan.
- Stroke segmen memakai background.
- Center menampilkan total.
- Legend di bawah menampilkan label dan value.
- Tidak memakai label di slice pada mobile.
- Tidak mengandalkan warna saja.

### 14.7. Chart Palette

File: `app/globals.css`

Palette mengikuti `html[data-theme-preset]` dan `.dark`.

| Theme preset     | Chart 1             | Chart 2 | Chart 3 | Chart 4 | Chart 5 |
| ---------------- | ------------------- | ------- | ------- | ------- | ------- |
| default          | primary ink         | slate   | amber   | teal    | rose    |
| modern-blue      | primary blue        | cyan    | amber   | emerald | rose    |
| violet-saas      | primary violet      | indigo  | pink    | teal    | amber   |
| emerald-business | primary emerald     | teal    | amber   | sky     | rose    |
| neutral-minimal  | primary charcoal    | slate   | olive   | clay    | sand    |
| high-contrast    | primary black/white | red     | blue    | green   | purple  |

Aturan:

- Chart 1 mengikuti `var(--primary)`.
- Chart 2 sampai 5 didefinisikan sebagai token `--chart-2..5`.
- Dark mode memakai lightness yang sesuai background.
- Nilai final memakai `oklch`.
- Setiap pasangan chart dengan background minimal 3:1, atau diberi label/legend/pattern.
- `AppearanceConfig.chartPalette` tetap disediakan untuk Phase 7.
- Phase 6 tidak menambahkan chart palette selector.
- Custom accent tetap mempengaruhi chart 1 melalui `--primary`.

### 14.8. Accessibility Chart

- Recharts accessibility layer aktif.
- Chart title deskriptif.
- Summary `sr-only` berisi angka penting.
- Legend text tidak hanya warna.
- Previous series memakai dashed line.
- Tooltip dapat dibuka keyboard melalui accessibility layer.
- Tidak ada chart yang bergantung pada hover saja.

---

## 15. Widget Specifications

### 15.1. MetricOverviewWidget

- Satu surface lebar.
- Layout desktop: primary 2/5, secondary 3/5.
- Layout mobile: primary di atas, secondary stack atau grid 1 kolom.
- Primary memakai surface `bg-primary text-primary-foreground`.
- Secondary memakai surface card di sisi kanan.
- Surface dipisah border, bukan dua card bertumpuk.
- Primary menampilkan label, value, change, comparison label, dan periode.
- Secondary menampilkan label, value, change ringkas.
- Angka primary minimal 36px desktop, 30px mobile.
- Tidak memakai sparkline pada Phase 6.

### 15.2. LineTrendWidget

- `ChartCard`.
- `LineChart`.
- Current dan previous.
- Summary memakai aggregation dari chart metric config.
- Tinggi 320px desktop, 240px mobile.
- Empty state jika kurang dari 2 point.

### 15.3. AreaTrendWidget

- `ChartCard`.
- `AreaChart`.
- Current series.
- Summary memakai aggregation dari chart metric config.
- Tinggi 320px desktop, 240px mobile.

### 15.4. BarComparisonWidget

- `ChartCard`.
- `BarChart`.
- Current dan previous per kategori.
- Tinggi 280px desktop, 240px mobile.
- Legend di bawah.

### 15.5. DonutDistributionWidget

- `ChartCard`.
- `PieChart` dengan inner radius.
- Total di tengah.
- Legend di bawah.
- Tinggi 280px desktop, 240px mobile.

### 15.6. ActivityFeedWidget

- `DashboardWidgetFrame`.
- `ActivityFeed`.
- Maksimal 6 item.
- Empty state: `No activity in this range.`

### 15.7. RecentRecordsWidget

- `DashboardWidgetFrame`.
- `RecordList`.
- Maksimal 5 row.
- Title dan columns dari preset.
- Empty state: `No records in this range.`

### 15.8. ProgressListWidget

- `DashboardWidgetFrame`.
- `ProgressList`.
- 4 item maksimal.
- Empty state: `No progress data.`

### 15.9. QuickActionsWidget

- `DashboardWidgetFrame`.
- Grid link 2 kolom desktop, 1 kolom mobile.
- Setiap action minimal 44px.
- Filter module enabled dan permission.
- Empty state jika tidak ada action.

### 15.10. DeadlineListWidget

- `DashboardWidgetFrame`.
- List deadline dengan status badge dan due date.
- Status:
  - `on-track`: success text.
  - `at-risk`: warning text.
  - `overdue`: destructive text.
- Status memakai teks + ikon, bukan warna saja.
- Empty state: `No upcoming deadlines.`

---

## 16. Quick Actions & Permissions

### 16.1. Auth Context

`QuickActionsWidget` memakai `useAuth` dan `hasAllPermissions`.

### 16.2. Action Resolution

```ts
const actions = moduleIds
  .map(getModuleById)
  .filter(Boolean)
  .filter((module) => module.enabled)
  .filter((module) => hasAllPermissions(user, module.requiredPermissions))
```

- Href: `module.route`.
- Label: `module.label`.
- Description: `module.description`.
- Icon: `NavIcon` controlled mapping.
- Tidak ada action dengan `href="#"`.
- Tidak ada action untuk module disabled.
- Tidak ada action tanpa permission.

### 16.3. Permission Test

- Super Admin melihat semua action General Business.
- Staff tidak melihat Reports.
- Viewer melihat Users, Files, Reports, Settings.
- Module disabled disaring.
- User null menghasilkan empty state.

---

## 17. Loading, Empty, Error & QA States

### 17.1. Loading

- `DashboardSkeleton` dirender saat preferences belum siap dan saat data request berjalan.
- Skeleton meniru header, primary KPI, dan widget grid.
- `role="status"`, `aria-live="polite"`, `aria-busy="true"`.
- Teks screen reader: `Loading dashboard`.
- Tidak memakai spinner penuh layar.
- Tidak ada artificial delay.
- Saat data siap, skeleton diganti tanpa layout shift besar.

### 17.2. Empty

- Page header dan controls tetap terlihat.
- `EmptyState` dengan title `No dashboard data`.
- Description menjelaskan range dan preset.
- Tidak menampilkan angka 0 palsu.
- Tidak ada chart kosong yang tetap dirender.
- Empty result dari service atau `?state=empty`.
- Aksi tidak wajib. Jika ada, hanya action nyata seperti mengganti range.

### 17.3. Error

- Page header dan controls tetap terlihat.
- `ErrorState` dengan heading level h2.
- Message generik.
- Tombol `Try again` memicu reload data.
- Tidak menampilkan stack trace.
- Error dari repository atau `?state=error`.

### 17.4. Widget Empty

- Chart tanpa data menampilkan empty state di dalam widget.
- Activity kosong, records kosong, progress kosong, quick actions kosong, deadline kosong.
- Widget empty tidak menghapus header widget.
- Widget empty tidak menampilkan fake data.

### 17.5. QA Query

- `?state=empty` memaksa empty result.
- `?state=error` memaksa error result.
- Nilai lain diabaikan.
- Query dipakai manual QA dan browser test.
- Retry menghapus override lokal.
- Query tidak diubah menjadi fitur user.

### 17.6. ErrorState Heading

Tambahkan prop opsional:

```ts
interface ErrorStateProps {
  headingLevel?: "h1" | "h2"
}
```

Default `h1` untuk mempertahankan route error. Dashboard memakai `h2`.

---

## 18. Responsive & Accessibility

### 18.1. Responsive

- 320, 390, 768, 1024, 1440.
- Tidak ada horizontal overflow halaman.
- Date range control tetap 44px.
- Preset selector full width pada mobile.
- Chart labels disederhanakan.
- Legend wrap.
- Record table berubah menjadi list pada mobile.
- Primary metric tetap terbaca.
- Widget grid 1/2/12 kolom.
- Tidak ada chart dengan fixed width yang melebihi container.

### 18.2. Accessibility

- Satu h1 per halaman.
- Widget title h2.
- Preset selector punya visible label.
- Date range group punya accessible name.
- Tombol range memakai `aria-pressed`.
- Chart title dan summary.
- Table caption.
- Progressbar attributes.
- Link dan button minimal 44px.
- Focus ring terlihat di light/dark.
- Tidak ada kontrol mati.
- Warna bukan satu-satunya pembeda.
- Reduced motion: chart animation off.
- Keyboard reachable untuk selector, range, chart, links.
- Touch target date range 44px.
- Tooltip dan legend dapat dibaca.

---

## 19. Visual Direction

Arah: **Executive operations**.

- Data-first, bukan landing page.
- Satu focal point: primary metric surface.
- Grid bervariasi, bukan empat kartu KPI identik.
- Surface flat dengan border tipis, shadow minimal.
- Whitespace disiplin.
- Tipografi angka kuat.
- Chart palette hangat dan terkontrol.
- Tidak memakai gradient dekoratif, blob, glassmorphism, atau glow.
- Tidak memakai ilustrasi generik.
- Tidak memakai foto.
- Tidak memakai badge AI atau dekorasi status palsu.
- `Demo data` badge adalah label fungsional.
- Warna accent hanya pada primary metric, chart 1, link aktif, dan focus.
- Dark mode tetap terbaca.
- Shell Phase 3 tidak berubah.
- Auth Phase 5 tidak berubah.

Prinsip:

- Tabular numbers untuk KPI.
- Label kecil, sentence case.
- Chart gridline subtle.
- Table row ringkas.
- Quick actions seperti control panel, bukan card grid landing page.

---

## 20. File Plan

### 20.1. Create

```text
features/dashboard/types/dashboard.types.ts
features/dashboard/repositories/dashboard.repository.ts
features/dashboard/services/dashboard.service.ts
features/dashboard/hooks/use-dashboard-data.ts
features/dashboard/hooks/use-dashboard-preferences.ts
features/dashboard/utils/date-range.ts
features/dashboard/utils/metrics.ts
features/dashboard/utils/format.ts
features/dashboard/utils/preset-preference.ts
features/dashboard/utils/query-state.ts
features/dashboard/components/dashboard-overview.tsx
features/dashboard/components/dashboard-header.tsx
features/dashboard/components/dashboard-skeleton.tsx
features/dashboard/components/dashboard-state-panel.tsx
features/dashboard/components/dashboard-widget-grid.tsx
features/dashboard/components/dashboard-widget-frame.tsx
features/dashboard/components/dashboard-widget.tsx
features/dashboard/components/preset-selector.tsx
features/dashboard/components/date-range-control.tsx
features/dashboard/components/metric-overview-widget.tsx
features/dashboard/components/line-trend-widget.tsx
features/dashboard/components/area-trend-widget.tsx
features/dashboard/components/bar-comparison-widget.tsx
features/dashboard/components/donut-distribution-widget.tsx
features/dashboard/components/activity-feed-widget.tsx
features/dashboard/components/recent-records-widget.tsx
features/dashboard/components/progress-list-widget.tsx
features/dashboard/components/quick-actions-widget.tsx
features/dashboard/components/deadline-list-widget.tsx
features/dashboard/components/chart-tooltip.tsx
features/dashboard/index.ts

components/data-display/metric-card.tsx
components/data-display/chart-card.tsx
components/data-display/activity-feed.tsx
components/data-display/record-list.tsx
components/data-display/progress-list.tsx
components/data-display/widget-empty-state.tsx

infrastructure/mock/datasets/dashboard.mock.ts
infrastructure/repositories/mock/dashboard.mock-repository.ts

composition/dashboard.ts

tests/unit/dashboard/date-range.test.ts
tests/unit/dashboard/metrics.test.ts
tests/unit/dashboard/preset-preference.test.ts
tests/unit/dashboard/query-state.test.ts
tests/unit/dashboard/quick-actions.test.ts
tests/integration/dashboard/dashboard-service.test.ts
tests/integration/dashboard/dashboard-fixture.test.ts
```

### 20.2. Modify

```text
package.json
bun.lock
app/globals.css
app/(dashboard)/dashboard/page.tsx
composition/presets/preset.types.ts
composition/presets/create-preset.ts
composition/presets/general-business.preset.ts
composition/presets/saas.preset.ts
composition/presets/ecommerce.preset.ts
composition/presets/finance.preset.ts
composition/presets/project-management.preset.ts
composition/presets/crm.preset.ts
composition/presets/index.ts
composition/app.config.ts
components/feedback/error-state.tsx
tests/unit/config/dashboard-presets.test.ts
tests/unit/config/app-config.test.ts
docs/ARCHITECTURE.md
docs/DESIGN.md
docs/COMPONENTS.md
docs/DEVELOPMENT.md
docs/IMPLEMENTATION_PLAN.md
README.md
docs/specifications/phase-5-mock-auth-configuration.md
```

### 20.3. Not Touched

```text
features/auth
features/users
features/roles
features/notifications
features/audit-logs
app/(auth)
app/(dashboard)/*/page.tsx selain dashboard
components/ui
components/theme
components/navigation
infrastructure/mock/store
```

---

## 21. Testing

### 21.1. Unit Tests

`tests/unit/dashboard/date-range.test.ts`

- Window 7, 14, 30, 90.
- Previous period sama panjang.
- Batas tanggal UTC.
- Range label.
- `getDefaultRange`.

`tests/unit/dashboard/metrics.test.ts`

- Sum, average, latest.
- Previous value.
- Change percent.
- Previous 0 menjadi null.
- Good direction.
- Non-negative aggregate.

`tests/unit/dashboard/preset-preference.test.ts`

- Default dari AppConfig.
- Baca stored preset valid.
- Invalid value dihapus.
- Save/read roundtrip.
- Storage error fallback.
- Date range tidak disimpan.

`tests/unit/dashboard/query-state.test.ts`

- `empty`, `error`, dan invalid.
- Query state hanya initial.
- Retry override.

`tests/unit/dashboard/quick-actions.test.ts`

- Super Admin.
- Staff.
- Viewer.
- Disabled module.
- Null user.

`tests/unit/config/dashboard-presets.test.ts`

- 6 preset.
- Widget count.
- Widget ID unik.
- Semua 10 kind terpakai.
- 4 metric, 1 primary.
- Chart ref valid.
- Record columns valid.
- Quick actions ID valid.
- Default range valid.
- General Business 6 widget.
- Quick actions hanya General Business.

`tests/unit/config/app-config.test.ts`

- AppConfig valid setelah preset migration.
- Preset widget terdaftar.
- Duplicate module/preset tetap ditolak.

### 21.2. Integration Tests

`tests/integration/dashboard/dashboard-fixture.test.ts`

- 6 fixture.
- 180 metric days.
- Category sets valid.
- Activity, records, progress, deadline counts.
- Determinism.
- No NaN/Infinity.
- Date format.

`tests/integration/dashboard/dashboard-service.test.ts`

- Ready result untuk 6 preset x 4 range.
- Widget order sesuai preset.
- Widget title sesuai preset.
- Metric values dan comparison.
- Chart points count.
- Activity dan record filter.
- Empty result.
- Error result.
- Repository throw.
- Unknown preset.
- Quick actions config.
- Snapshot tidak memutasi fixture.

### 21.3. Manual Browser

- Login 5 akun.
- Dashboard tampil untuk semua role.
- Enam preset dapat dipreview.
- Preset bertahan setelah reload.
- Preset kembali ke AppConfig default setelah localStorage clear.
- Date range 7/14/30/90.
- Range reset saat ganti preset.
- Range kembali ke default setelah reload.
- Chart line, area, bar, dan donut.
- Chart tooltip keyboard.
- KPI comparison.
- Quick actions sesuai permission.
- Staff tidak melihat Reports.
- Direct dashboard route.
- Empty `?state=empty`.
- Error `?state=error`.
- Retry.
- 320, 390, 768, 1024, 1440.
- Light/dark.
- Font dan chart palette.
- Tidak ada horizontal overflow.
- Tidak ada console error.
- Session/auth Phase 5 tetap berfungsi.

### 21.4. Quality Gate

```bash
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
```

Tidak ada RTL, component test, Playwright, atau E2E baru di Phase 6.

---

## 22. Implementation Order

1. Install `recharts@^3.11.3` dan `react-is@19.3.1`.
2. Extend preset types, create helper, dan 6 preset config.
3. Update `dashboard-presets.test.ts` dan `app-config.test.ts`.
4. Tambah dashboard types, date utility, metric utility, format utility.
5. Tambah fixture deterministik dan repository.
6. Tambah service dan factory.
7. Tambah service/fixture integration test.
8. Tambah preset preference, query state, dan hooks.
9. Tambah shared data-display components.
10. Tambah chart palette CSS.
11. Tambah chart widgets.
12. Tambah activity, records, progress, quick actions, deadline widgets.
13. Tambah dashboard header, selector, date control, grid, skeleton, state panel.
14. Ganti dashboard placeholder dengan overview.
15. Tambah unit test quick actions, preferences, query state.
16. Browser QA responsive, light/dark, chart, state, permission.
17. Update dokumentasi dan status.
18. Quality gate.

---

## 23. Verification & Acceptance

### 23.1. Acceptance Mapping

| Phase 6 Task           | Bukti                                          |
| ---------------------- | ---------------------------------------------- |
| Dashboard overview     | `/dashboard` bukan placeholder                 |
| Widget grid            | `DashboardWidgetGrid` dan span size            |
| KPI card               | `MetricOverviewWidget` 1 primary + 3 secondary |
| Chart card             | `ChartCard` dan Recharts widgets               |
| Line/area/bar/donut    | Empat chart widget                             |
| Activity feed          | `ActivityFeedWidget`                           |
| Recent transactions    | `RecentRecordsWidget` preset-aware             |
| Progress widget        | `ProgressListWidget`                           |
| Quick action widget    | `QuickActionsWidget` dan permission filter     |
| Date range filter      | 7/14/30/90 dan period comparison               |
| Comparison period      | previous equal-length window                   |
| 6 preset configuration | Enam preset typed dan test                     |
| Preset preview         | Selector dan localStorage                      |
| Mock analytics data    | Fixture deterministik 180 hari                 |
| Loading state          | Dashboard skeleton                             |
| Empty state            | Dashboard empty panel dan widget empty         |
| Error state            | Dashboard error panel dan retry                |

### 23.2. Acceptance Checklist

- [ ] Enam preset tampil.
- [ ] Preset default berasal dari AppConfig.
- [ ] Preset preview bertahan setelah reload.
- [ ] Date range berfungsi.
- [ ] Range reset saat preset berubah.
- [ ] Comparison periode sebelumnya benar.
- [ ] Semua 10 widget kind terpakai.
- [ ] General Business memiliki 6 widget.
- [ ] KPI 1 primary + 3 secondary.
- [ ] Chart responsive.
- [ ] Chart palette mengikuti theme preset.
- [ ] Quick actions mengikuti permission.
- [ ] Loading, empty, error state tersedia.
- [ ] `?state=empty` dan `?state=error` berfungsi.
- [ ] Tidak ada route per preset.
- [ ] Tidak ada widget editor.
- [ ] Tidak ada horizontal overflow 320.
- [ ] Light/dark bekerja.
- [ ] Keyboard chart dan controls bekerja.
- [ ] Tidak ada console error.
- [ ] Auth Phase 5 tetap berfungsi.
- [ ] Quality gate lulus.

---

## 24. Documentation Updates

| Dokumen                              | Perubahan                                                            |
| ------------------------------------ | -------------------------------------------------------------------- |
| `ARCHITECTURE.md`                    | Dashboard read model, fixture, service, chart, preset preview, range |
| `DESIGN.md`                          | Dashboard visual direction, grid, chart palette, responsive          |
| `COMPONENTS.md`                      | Data-display components dan dashboard feature components             |
| `DEVELOPMENT.md`                     | Dashboard fixture workflow, preset preview, range, QA state          |
| `IMPLEMENTATION_PLAN.md`             | Phase 6 status, spec link, snapshot, change log                      |
| `README.md`                          | Phase 6 status, dashboard routes, Recharts dependency, limitations   |
| `phase-5-mock-auth-configuration.md` | Integration note untuk `defaultRange`, preset fields, quick-actions  |

---

## 25. Risks & Trade-offs

| Risiko                          | Dampak                                              | Mitigasi                                                          |
| ------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------- |
| Recharts bundle size            | Initial JS dashboard bertambah                      | Chart hanya di route dashboard; bundle analysis Phase 11          |
| Fixed fixture date              | Data terlihat tidak real-time                       | Label demo; asOf deterministik                                    |
| Preset preview divergen         | localStorage berbeda dari AppConfig                 | AppConfig tetap default; label preview; clear preference tersedia |
| Read model terpisah             | Data dashboard tidak mengikuti perubahan user/audit | Dashboard hanya demo; analytics Phase 8 memakai domain sendiri    |
| Chart accessibility             | Recharts belum sempurna untuk semua screen reader   | Accessibility layer, title, summary, legend, teks                 |
| Chart palette contrast          | Palette bisa gagal kontras                          | Token oklch, verifikasi light/dark, label dan legend              |
| Date range 90 butuh data lama   | Fixture harus 180 hari                              | Generator deterministik 180 hari                                  |
| Comparison previous 0           | Perubahan tidak terdefinisi                         | Tampilkan `No prior data`                                         |
| Query QA bocor ke user          | User dapat membuka state palsu                      | Dokumentasi jelas; tidak ada kontrol UI; hanya QA                 |
| Widget editor tidak ada         | User tidak bisa mengubah layout                     | Non-goal Phase 6; Phase 10/7 dapat menambah                       |
| Chart label mobile              | Axis bisa sesak                                     | Tick minimum gap, label ringkas, legend wrap, tinggi stabil       |
| LocalStorage preset write gagal | Preference tidak bertahan                           | Abaikan error, tetap gunakan pilihan di memori                    |
| Recharts CSS variable           | Beberapa browser bisa gagal resolve var di SVG      | Verifikasi browser; fallback resolve token jika diperlukan        |
| Percentage/currency formatting  | Format tidak konsisten                              | Utility format tunggal, locale en-US, USD                         |

---

## 26. Implementation Notes

Implementasi Phase 6 selesai dan diverifikasi.

- Recharts 3.11.3 dan `react-is` 19.3.1 terpasang.
- Recharts memakai `ResponsiveContainer`, bukan prop `responsive`, karena prop tersebut tidak menghasilkan SVG pada wrapper dashboard.
- `DashboardTrendData` membawa `format` agar line/area tidak hardcode currency.
- Bar dan donut memiliki `barFormat`, `barAggregation`, dan `donutAggregation` untuk menjaga konsistensi snapshot dan periode.
- Chart palette berada di `app/globals.css` dan mengikuti `data-theme-preset` serta dark mode.
- Dashboard memakai read model mandiri dengan fixture deterministik 180 hari.
- Preset preview memakai localStorage `uad-dashboard-preset-v1`.
- Date range tidak disimpan dan reset saat preset berubah.
- Empty/error QA memakai `?state=empty` dan `?state=error`.
- ErrorState mendapat `headingLevel` agar dashboard tetap memiliki satu h1.
- Motion chart dimatikan. Hover, press, dan focus tetap aktif.
- Browser QA mencakup 6 preset, 4 range, 5 akun, permission quick actions, cross-tab auth tetap aman, light/dark, chart palette, 320/390/768/1024/1440, empty/error/retry, no overflow, dan console error check.
- Review fixes: kategori dan KPI memakai sumber metrik yang sama, AOV diturunkan dari revenue/orders, deadline diurutkan, summary chart memuat change, QA preview state sync ke query, donut legend fleksibel, retry button 44px, dan quick-action test ditambahkan.

**Verifikasi:** format, lint, typecheck, 165 unit/integration test, production build, dan browser QA lulus.

**Catatan Phase 7:** DataTable TanStack Table dan React Hook Form dipasang lebih awal dari rencana Phase 9. Dashboard Phase 6 tidak berubah; fondasi table/form dipakai modul core.

**Status spec:** Implemented - Verified.
