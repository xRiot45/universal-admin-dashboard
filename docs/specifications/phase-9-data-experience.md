# Phase 9 - Data Experience Technical Specification

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Phase 9 Data Experience Technical Specification                                                                                                                                                                                                             |
| Produk              | Universal Admin Dashboard                                                                                                                                                                                                                                   |
| Versi dokumen       | 1.0.0                                                                                                                                                                                                                                                       |
| Versi produk        | 0.0.1                                                                                                                                                                                                                                                       |
| Status              | Implemented - Verified                                                                                                                                                                                                                                      |
| Bahasa              | Indonesia                                                                                                                                                                                                                                                   |
| Terakhir diperbarui | 2026-12-11                                                                                                                                                                                                                                                  |
| Phase               | 9 - Data Experience                                                                                                                                                                                                                                         |
| Dokumen terkait     | [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [DESIGN.md](../DESIGN.md), [COMPONENTS.md](../COMPONENTS.md), [DEVELOPMENT.md](../DEVELOPMENT.md), [phase-8-advanced-modules.md](./phase-8-advanced-modules.md) |

Dokumen ini adalah spesifikasi teknis Phase 9. Implementasi tidak boleh menyimpang tanpa memperbarui spec ini dan dokumen terkait.

## Daftar Isi

1. Decision Log
2. Scope & Non-Goals
3. Baseline Codebase
4. Architecture Overview
5. Shared Foundations
6. Module Changes
7. Data Contracts & Filter Changes
8. Permissions, Routes & Navigation
9. Mock Data & Persistence
10. State, Feedback & QA States
11. Visual, Responsive & Accessibility
12. File Plan
13. Testing
14. Implementation Order
15. Verification & Acceptance
16. Documentation Updates
17. Risks & Trade-offs
18. Review Notes
19. Implementation Notes

---

## 1. Decision Log

| Topik                  | Keputusan                                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------------- |
| Client-side demo       | Reports; users dan support tetap server-side                                                         |
| Modul advanced penuh   | Users, Reports, Support                                                                              |
| Audit logs             | Hanya faceted filter action/actor; tanpa multi-sort, column controls, atau export baru               |
| Tabel lain             | Roles, Files, Notifications tidak berubah selain kompatibilitas DataTable                            |
| Import                 | Users CSV import nyata; baris valid dibuat lewat `users.create`                                      |
| Import format          | Header `name,email,role,status`; role menerima nama atau key; status opsional default `active`       |
| Import partial         | Partial success; baris valid dibuat, baris gagal dilaporkan, dialog tetap terbuka jika ada kegagalan |
| Import limit           | Maksimal 50 baris dan 1 MB per file                                                                  |
| Import side effect     | Setiap user membuat audit log dan actor notification; trade-off diterima                             |
| Faceted filter         | Multi-select, tanpa count, dengan chip individual dan Clear all                                      |
| Facet modules          | Users status/role; Support status/priority/category; Audit action/actor                              |
| Filter contract        | Filter facet menjadi array; repository memakai `includes`                                            |
| Column visibility      | Didukung; minimal satu kolom data terlihat; kolom aksi tidak dapat disembunyikan                     |
| Column ordering        | Menu Move left/right; tanpa dependency drag-and-drop                                                 |
| Column resizing        | Handle header, min 80px, max 480px; nonaktif di bawah `md`                                           |
| Layout persistence     | localStorage per tabel; reset tersedia; schema Zod                                                   |
| Multi-sort             | Shift+click; prioritas sort ditampilkan di header                                                    |
| Export rows            | Semua filtered rows, bukan halaman aktif                                                             |
| Export columns         | Hanya kolom visible yang memiliki nilai export                                                       |
| Export limit           | Maksimal 1000 baris; mock data jauh di bawah batas                                                   |
| URL sync               | Tidak ada; search, filter, sort, page tetap local state                                              |
| New dependency         | Tidak ada                                                                                            |
| New permission         | Tidak ada; import memakai `users.create`                                                             |
| New route              | Tidak ada                                                                                            |
| MockDatabase           | Tidak ada koleksi atau schema baru                                                                   |
| Testing                | Vitest unit/integration dan browser QA; RTL/E2E tetap Phase 11                                       |
| Backward compatibility | Semua prop baru DataTable opsional; tabel lama tidak boleh berubah perilaku                          |

### 1.1. Penyelesaian Konflik Keputusan

- "Seluruh dataset diproses TanStack Table" untuk client mode dimaknai sebagai sort dan pagination oleh TanStack Table. Search dan filter modul tetap dijalankan di client oleh hook modul.
- Audit hanya masuk scope faceted filter karena dua jawaban sebelumnya menetapkan tiga modul advanced penuh dan facet users/support/audit.
- Export "semua filtered rows" memakai filter dan sort aktif, bukan selection. Selection-first tidak dipakai.
- Import partial tetap memakai `users.create` per baris sehingga side effect audit/notification per user adalah perilaku yang disetujui.
- Column ordering memakai menu, bukan drag-and-drop, untuk menjaga keyboard accessibility tanpa dependency baru.
- Layout kolom disimpan di localStorage, bukan URL atau profil user, agar scope tetap client-only.

---

## 2. Scope & Non-Goals

### 2.1. Scope

- DataTable reusable dengan mode server dan client.
- Multi-column sorting dengan Shift+click dan indikator prioritas.
- Column visibility, column ordering, dan column resizing.
- Persistensi layout kolom per tabel di localStorage.
- Faceted filter multi-select untuk users, support, dan audit logs.
- Chip filter aktif dengan penghapusan individual dan Clear all.
- CSV export tabel untuk users, reports, dan support.
- CSV import users dengan template, preview, validasi, dan partial success.
- Client-side data processing untuk Reports.
- Multi-select filter contract pada users, support, dan audit logs.
- Dokumentasi state tabel, mode, layout, export, dan import.
- Unit test, integration test, dan browser QA.
- Sinkronisasi `IMPLEMENTATION_PLAN`, `COMPONENTS`, `ARCHITECTURE`, `DESIGN`, `DEVELOPMENT`, dan `README` setelah implementasi.

### 2.2. Non-Goals

- URL sync untuk search, filter, sort, atau page.
- Server-side export endpoint.
- Export PDF, Excel, atau JSON.
- Import roles, files, support, atau billing.
- Formula atau template mapping yang dapat dikonfigurasi.
- Drag-and-drop column reordering.
- Column pinning, grouping, aggregation, atau row expansion.
- Facet count server-side.
- Saved views atau named table presets.
- Per-user layout persistence di backend.
- Column resizing di mobile.
- Perubahan permission, route, navigasi, atau registry.
- Perubahan MockDatabase schema atau fixture.
- Component test RTL atau E2E Playwright baru; tetap Phase 11.
- Command palette, global search, shortcut manager, atau multi-tab; tetap Phase 10.

---

## 3. Baseline Codebase

### 3.1. Stack Relevan

| Item            | Kondisi                   |
| --------------- | ------------------------- |
| Next.js         | 16.4.6                    |
| React           | 19.3.1                    |
| TypeScript      | Strict                    |
| Tailwind CSS    | 4                         |
| TanStack Table  | 9.3.1                     |
| React Hook Form | Terpasang                 |
| Zod             | Terpasang                 |
| Vitest          | Terpasang                 |
| Mock data       | Deterministik Phase 4-8   |
| Test saat ini   | 262 unit/integration test |

### 3.2. DataTable Saat Ini

`components/data-table/data-table.tsx` adalah fondasi server-side murni.

| Aspek             | Kondisi                                                            |
| ----------------- | ------------------------------------------------------------------ |
| Features          | `rowSelectionFeature`, `rowPaginationFeature`, `rowSortingFeature` |
| Pagination        | `manualPagination: true`                                           |
| Sorting           | `manualSorting: true`, single-column melalui header button         |
| Row selection     | Per halaman, dikontrol parent                                      |
| Bulk bar          | Ada, menampilkan jumlah selected                                   |
| Pagination UI     | Prev/next, jumlah baris                                            |
| Mobile            | `mobileRow` renderer kartu di bawah `md`                           |
| States            | Loading skeleton, error, empty, no-result, filtered                |
| Column features   | Belum ada visibility, sizing, resizing, ordering                   |
| Client row models | Belum terdaftar                                                    |

### 3.3. Consumer DataTable

| Modul         | Route            | Mode saat ini | Selection | Bulk  | Export tabel |
| ------------- | ---------------- | ------------- | --------- | ----- | ------------ |
| Users         | `/users`         | Server        | Ya        | Ya    | Belum        |
| Roles         | `/roles`         | Server        | Tidak     | Tidak | Tidak        |
| Reports       | `/reports`       | Server        | Tidak     | Tidak | Per report   |
| Files         | `/files`         | Server        | Tidak     | Tidak | Tidak        |
| Audit Logs    | `/audit-logs`    | Server        | Tidak     | Tidak | Tidak        |
| Support       | `/support`       | Server        | Tidak     | Tidak | Tidak        |
| Notifications | `/notifications` | Server        | Tidak     | Tidak | Tidak        |

### 3.4. Shared Utility Saat Ini

| Utility               | Lokasi                       | Dipakai Phase 9                        |
| --------------------- | ---------------------------- | -------------------------------------- |
| `toCsv`               | `lib/utils/csv.ts`           | Export dan template import             |
| `downloadCsv`         | `lib/utils/csv.ts`           | Export dan template import             |
| `escapeCsvCell`       | `lib/utils/csv.ts`           | Export                                 |
| `applySort`           | `lib/utils/query.ts`         | Multi-sort server-side sudah mendukung |
| `paginate`            | `lib/utils/query.ts`         | Fetch all pages                        |
| `normalizePagination` | `lib/utils/query.ts`         | Fetch all pages                        |
| `matchesSearch`       | `lib/utils/query.ts`         | Filter reports client-side             |
| `parsePreviewState`   | `lib/utils/preview-state.ts` | Empty/error QA state                   |

### 3.5. Gap Phase 9

| Task Phase 9              | Status baseline | Target                    |
| ------------------------- | --------------- | ------------------------- |
| Client-side mode          | Belum           | Reports                   |
| Multi-column sorting      | Belum           | Users, Reports, Support   |
| Column visibility         | Belum           | Users, Reports, Support   |
| Column resizing           | Belum           | Users, Reports, Support   |
| Column reordering         | Belum           | Users, Reports, Support   |
| Faceted filter            | Belum           | Users, Support, Audit     |
| Import UI                 | Belum           | Users                     |
| Table state documentation | Belum           | `COMPONENTS` dan spec ini |

---

## 4. Architecture Overview

### 4.1. Prinsip

1. DataTable tetap satu fondasi untuk semua tabel.
2. Fitur baru opt-in agar tujuh consumer lama tidak berubah perilaku.
3. Server mode tetap memakai query hook modul.
4. Client mode hanya memakai TanStack Table untuk sort dan pagination.
5. Search dan filter tetap tanggung jawab modul karena bergantung pada domain.
6. Layout kolom adalah presentational state, bukan domain state.
7. Export memakai filter dan sort aktif, bukan state halaman.
8. Import adalah workflow users, bukan capability generik lintas modul.

### 4.2. Component Graph

```text
Page module
  └── module hook (search, filter, query/server data)
        ├── DataTable
        │     ├── DataTableBulkBar
        │     ├── DataTableColumnHeader
        │     │     └── resize handle
        │     ├── DataTablePagination
        │     └── mobileRow renderer
        ├── Module toolbar
        │     ├── DataTableFacetedFilter
        │     ├── DataTableActiveFilters
        │     ├── DataTableColumnMenu
        │     └── DataTableExportButton
        └── module dialog
              └── UserImportDialog
```

### 4.3. Mode Matrix

| Aspek       | Server mode                      | Client mode                                  |
| ----------- | -------------------------------- | -------------------------------------------- |
| Sumber data | Hook memanggil service per query | Hook memuat seluruh dataset sekali           |
| Search      | Service/repository               | Hook modul                                   |
| Filter      | Service/repository               | Hook modul                                   |
| Sort        | Repository, `SortParams[]`       | TanStack `getSortedRowModel`                 |
| Pagination  | Repository                       | TanStack `getPaginatedRowModel`              |
| Row count   | `result.total`                   | `data.length`                                |
| State owner | Hook modul                       | Hook untuk filter/sort; DataTable untuk page |
| Digunakan   | Users, Support                   | Reports                                      |

### 4.4. State Ownership

| State             | Server mode      | Client mode                      | Persistensi  |
| ----------------- | ---------------- | -------------------------------- | ------------ |
| Search            | Module hook      | Module hook                      | Tidak        |
| Facet filters     | Module hook      | Tidak dipakai                    | Tidak        |
| Sorting           | Module hook      | Reports hook; DataTable fallback | Tidak        |
| Pagination        | Module hook      | DataTable internal               | Tidak        |
| Row selection     | Parent/DataTable | Parent/DataTable                 | Tidak        |
| Column visibility | Layout hook      | Layout hook                      | localStorage |
| Column order      | Layout hook      | Layout hook                      | localStorage |
| Column sizing     | Layout hook      | Layout hook                      | localStorage |

### 4.5. Runtime Flow

**Server query**

```text
toolbar change
  -> hook state
  -> service.list(filters, pagination, sort)
  -> repository filter/sort/paginate
  -> DataTable render page
```

**Client reports**

```text
mount
  -> fetchAllPages(reports.list)
  -> hook filter search/type/status
  -> DataTable client sort/paginate
  -> render page
```

**Export**

```text
Export CSV click
  -> read visible export columns
  -> loadRows()
     -> server: fetchAllPages(service.list with active filters/sort)
     -> client: filtered rows
  -> map exportValue
  -> toCsv
  -> downloadCsv
```

**Import**

```text
choose CSV
  -> size check
  -> parse CSV
  -> header/row validation
  -> role resolution + duplicate check
  -> preview
  -> sequential users.create
  -> refresh list + toast
```

---

## 5. Shared Foundations

### 5.1. DataTable v2 Public API

`components/data-table/data-table.tsx` tetap menjadi entry point.

```ts
export type DataTableMode = "server" | "client"

interface DataTableCommonProps<TData extends RowData> {
  columns: DataTableColumn<TData>[]
  data: TData[]
  getRowId: (row: TData) => string
  rowLabel?: (row: TData) => string
  isLoading?: boolean
  error?: string | null
  toolbar?: React.ReactNode
  bulkActions?: React.ReactNode
  emptyState?: React.ReactNode
  noResultsState?: React.ReactNode
  errorState?: React.ReactNode
  mobileRow?: (row: TData) => React.ReactNode
  onRetry?: () => void
  isFiltered?: boolean
  ariaLabel?: string
  enableMultiSort?: boolean
  columnVisibility?: ColumnVisibilityState
  columnOrder?: ColumnOrderState
  columnSizing?: ColumnSizingState
  onColumnVisibilityChange?: OnChangeFn<ColumnVisibilityState>
  onColumnOrderChange?: OnChangeFn<ColumnOrderState>
  onColumnSizingChange?: OnChangeFn<ColumnSizingState>
  enableColumnResizing?: boolean
}

interface DataTableServerProps {
  mode?: "server"
  rowCount: number
  pagination: PaginationState
  sorting?: SortingState
  rowSelection?: RowSelectionState
  onPaginationChange: (state: PaginationState) => void
  onSortingChange?: (state: SortingState) => void
  onRowSelectionChange?: (state: RowSelectionState) => void
}

interface DataTableClientProps {
  mode: "client"
  initialPageSize?: number
  sorting?: SortingState
  initialSorting?: SortingState
  rowSelection?: RowSelectionState
  onRowSelectionChange?: (state: RowSelectionState) => void
  onSortingChange?: (state: SortingState) => void
}

export type DataTableProps<TData extends RowData> =
  DataTableCommonProps<TData> & (DataTableServerProps | DataTableClientProps)
```

Aturan:

- `mode` default `server`.
- Server mode mempertahankan semua prop dan perilaku saat ini.
- Client mode tidak memakai `rowCount`, `pagination`, atau `onPaginationChange`.
- `enableMultiSort` default `false`; users, reports, dan support mengaktifkannya.
- `enableColumnResizing` default `false`; hanya aktif jika layout kolom diberikan.
- Semua prop layout opsional agar tabel lama tidak berubah.

### 5.2. Feature Registration

```ts
export const DATA_TABLE_FEATURES = tableFeatures({
  rowSelectionFeature,
  rowPaginationFeature,
  rowSortingFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnResizingFeature,
  columnOrderingFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    text: sortFn_text,
    datetime: sortFn_datetime,
  },
})
```

Catatan:

- `sortedRowModel` dan `paginatedRowModel` tidak dipakai server mode karena `manualSorting` dan `manualPagination` bernilai `true`.
- `sortFns` hanya relevan untuk client mode.
- Tipe `DataTableColumn` tetap memakai `ColumnDef<DataTableFeatures, TData, any>` dari Phase 7.

### 5.3. Server Mode

```ts
const table = useTable({
  features: DATA_TABLE_FEATURES,
  columns,
  data,
  rowCount,
  getRowId,
  state: {
    pagination,
    sorting: sorting ?? [],
    rowSelection: rowSelection ?? {},
    columnVisibility,
    columnOrder,
    columnSizing,
  },
  manualPagination: true,
  manualSorting: true,
  columnResizeMode: "onChange",
  enableColumnResizing,
  enableMultiSort: enableMultiSort ?? false,
  autoResetPageIndex: false,
  autoResetSorting: false,
  autoResetAll: false,
})
```

`table.getRowModel().rows` tetap menjadi sumber baris yang dirender.

### 5.4. Client Mode

```ts
const table = useTable({
  features: DATA_TABLE_FEATURES,
  columns,
  data,
  getRowId,
  state: {
    pagination: clientPagination,
    sorting: clientSorting,
    rowSelection: rowSelection ?? {},
    columnVisibility,
    columnOrder,
    columnSizing,
  },
  manualPagination: false,
  manualSorting: false,
  enableMultiSort: enableMultiSort ?? false,
  autoResetPageIndex: true,
  autoResetSorting: false,
  autoResetAll: false,
})
```

Aturan:

- `clientPagination` internal default `{ pageIndex: 0, pageSize: initialPageSize ?? 10 }`.
- `clientSorting` memakai `sorting` prop jika diberikan; fallback ke state internal yang dimulai dari `initialSorting ?? []`.
- Jika `sorting` tidak dikontrol parent, DataTable memperbarui state internal pada perubahan sort.
- `onSortingChange` selalu dipanggil dengan state sort berikutnya.
- Reports mengontrol `sorting` agar export dapat memakai urutan yang sama.
- `rowCount` untuk pagination UI adalah `data.length`.
- Data yang diterima client mode sudah difilter oleh hook modul.
- Parent tidak boleh mengirim `pagination` atau `onPaginationChange` pada client mode.
- Perubahan `data` karena filter mereset page ke 0 melalui `autoResetPageIndex`.

### 5.5. Pagination & Sorting

| Mode   | Pagination state   | Sorting state                    | Row model          |
| ------ | ------------------ | -------------------------------- | ------------------ |
| Server | Parent             | Parent                           | Pre-paginated      |
| Client | DataTable internal | Reports hook; DataTable fallback | Sorted + paginated |

Aturan UI:

- Pagination UI hanya tampil jika `rowCount > 0`.
- Label jumlah baris memakai `rowCount` efektif.
- Sorting header tetap memakai `aria-sort`.
- Di client mode, page kembali ke 1 saat filter berubah.
- Di server mode, page kembali ke 1 saat filter/sort berubah melalui hook.

### 5.6. Multi-Column Sorting

Perilaku:

- Klik header: sort ascending, lalu descending, lalu clear.
- Shift+click: menambah atau menghapus kolom dari daftar sort.
- Urutan sort mengikuti urutan klik.
- Kolom pertama tetap menjadi prioritas utama.
- Indikator prioritas ditampilkan jika jumlah sort lebih dari satu.

Header:

```text
Name ↑1    Email ↑2    Status
```

Aturan:

- `enableMultiSort` default `false`.
- Users, Reports, dan Support mengirim `enableMultiSort`.
- `isMultiSortEvent` default TanStack, yaitu Shift.
- Tooltip/aria label menyebut "Hold Shift to sort by multiple columns".
- `DataTableColumnMenu` menyediakan Clear sorting.
- Server mengirim seluruh `SortingState` sebagai `SortParams[]`.
- `applySort` sudah mendukung multi-sort; tidak perlu perubahan query helper.
- Default sort tetap dipertahankan saat daftar sort kosong.

### 5.7. Column Visibility

Aturan:

- Kolom dengan `enableHiding: false` pada column def tidak bisa disembunyikan.
- Kolom aksi memakai `enableHiding: false`.
- Minimal satu kolom data harus terlihat.
- Visibility disimpan sebagai map `{ [columnId]: boolean }`.
- Kolom yang tersembunyi tidak dirender dan tidak diekspor.
- Mobile row tidak terpengaruh visibility; mobile row adalah ringkasan tetap.
- `columnCount` untuk skeleton/empty `colSpan` memakai visible leaf columns + selection.
- Default visibility per modul didefinisikan di hook layout, bukan di DataTable.

Default yang diusulkan:

| Modul   | Kolom default visible                                                     |
| ------- | ------------------------------------------------------------------------- |
| Users   | User, Email, Role, Status, Created, Actions                               |
| Reports | Report, Type, Period, Rows, Status, Created, Actions                      |
| Support | Ticket, Requester, Assignee, Status, Priority, Category, Updated, Actions |

### 5.8. Column Ordering

Aturan:

- Order disimpan sebagai array column id.
- Hanya kolom data yang dapat dipindah.
- Kolom aksi selalu terakhir dan tidak dapat dipindah.
- Move left/right dilakukan dari menu, bukan drag.
- Move menukar posisi dengan kolom data terdekat yang terlihat.
- Kolom tersembunyi tetap mempertahankan posisinya di array order.
- Kolom baru yang belum ada di order ditambahkan di akhir sebelum kolom aksi.
- Reset mengembalikan urutan default modul.

Alasan:

- Keyboard accessible.
- Tidak menambah dependency drag-and-drop.
- Tidak konflik dengan resize handle.

### 5.9. Column Resizing

Aturan:

- `columnResizeMode: "onChange"`.
- `defaultColumn` memakai `minSize: 80`, `maxSize: 480`, `size: 160`.
- Kolom tertentu dapat menimpa ukuran melalui column def.
- Handle resize berada di tepi kanan header.
- Handle memiliki area sentuh minimal 12px dan cursor `col-resize`.
- Handle disembunyikan di bawah `md`.
- Resize hanya aktif jika `enableColumnResizing` bernilai `true`.
- Double-click handle mereset lebar kolom ke default.
- Lebar disimpan di `columnSizing`.
- Table memakai `table-fixed` hanya saat resizing aktif.
- Container `Table` sudah memiliki overflow-x-auto; tidak ada overflow halaman.

Batasan:

- Resize tidak tersedia untuk keyboard dan touch.
- Mobile memakai `mobileRow`, sehingga resize tidak diperlukan.
- Batas ini dicatat sebagai trade-off, bukan bug.

### 5.10. Layout Persistence

Hook baru: `components/data-table/use-data-table-layout.ts`.

```ts
interface UseDataTableLayoutOptions<TData> {
  tableId: string
  columns: DataTableColumn<TData>[]
  defaultVisibility?: ColumnVisibilityState
  defaultOrder?: ColumnOrderState
}

interface DataTableLayout<TData> {
  columnVisibility: ColumnVisibilityState
  columnOrder: ColumnOrderState
  columnSizing: ColumnSizingState
  visibleColumns: DataTableColumn<TData>[]
  isHydrated: boolean
  setColumnVisibility: OnChangeFn<ColumnVisibilityState>
  setColumnOrder: OnChangeFn<ColumnOrderState>
  setColumnSizing: OnChangeFn<ColumnSizingState>
  moveColumn: (columnId: string, direction: "left" | "right") => void
  reset: () => void
}
```

Storage key:

```text
uad-table-layout-v1:<tableId>
```

Contoh:

```text
uad-table-layout-v1:users
uad-table-layout-v1:reports
uad-table-layout-v1:support
```

Schema:

```ts
const tableLayoutSchema = z.strictObject({
  version: z.literal(1),
  visibility: z.record(z.string(), z.boolean()),
  order: z.array(z.string()),
  sizing: z.record(z.string(), z.number().min(80).max(480)),
})
```

Aturan:

- Baca localStorage di `useEffect`, bukan initial render, untuk menghindari hydration mismatch.
- Sebelum hydrated, render default layout.
- Jangan menulis localStorage sebelum hydrated.
- Penulisan localStorage di-debounce 250ms, terutama saat resize.
- Sanitasi `order` terhadap daftar column id saat ini.
- Buang column id yang sudah tidak ada.
- Tambahkan column id baru di akhir.
- Pastikan minimal satu kolom data visible.
- Paksa kolom aksi tetap visible dan berada di akhir.
- Jika JSON invalid atau schema gagal, pakai default dan hapus storage corrupt.
- `reset()` menghapus storage dan mengembalikan default.
- localStorage failure ditangkap dan diabaikan; layout tetap berfungsi in-memory.

### 5.11. Column Meta

Module augmentation TanStack Table:

```ts
declare module "@tanstack/react-table" {
  interface ColumnMeta<
    TFeatures extends TableFeatures,
    TData extends RowData,
    TValue extends CellData = CellData,
  > {
    align?: "left" | "right"
    exportLabel?: string
    exportValue?: (row: TData) => string | number | null | undefined
  }
}
```

Aturan:

- `align` menggantikan cast manual saat ini.
- `exportLabel` wajib jika header bukan string.
- `exportValue` wajib agar kolom masuk CSV.
- Kolom tanpa `exportValue` dilewati saat export.
- `exportValue` harus deterministik dan tidak memakai React node.

Contoh users:

```ts
helper.accessor("status", {
  header: "Status",
  meta: {
    exportLabel: "Status",
    exportValue: (user) => USER_STATUS_LABELS[user.status],
  },
})
```

### 5.12. DataTableColumnMenu

Komponen baru: `components/data-table/data-table-column-menu.tsx`.

```ts
interface DataTableColumnMenuProps<TData> {
  columns: DataTableColumn<TData>[]
  layout: DataTableLayout<TData>
  onClearSorting?: () => void
  disabled?: boolean
}
```

Isi menu:

- Checkbox visibility per kolom, kecuali kolom dengan `enableHiding: false`.
- Label kolom dari `meta.exportLabel` atau header string.
- Tombol Move left/right untuk kolom yang dapat dipindah.
- Clear sorting.
- Reset layout.
- Hint "Hold Shift while clicking a header to sort by multiple columns."

Aturan:

- Trigger berupa Button outline dengan icon `Columns3` dan label "Columns" di desktop.
- Di mobile trigger hanya icon dengan `aria-label="Table columns"`.
- Checkbox tidak dapat mematikan kolom terakhir yang visible.
- Tombol Move disabled pada posisi tepi.
- Menu tidak tersedia untuk tabel yang tidak memakai layout hook.
- Focus kembali ke trigger setelah menu ditutup.

### 5.13. DataTableFacetedFilter

Komponen baru: `components/data-table/data-table-faceted-filter.tsx`.

```ts
interface FacetOption<TValue extends string> {
  value: TValue
  label: string
  icon?: React.ComponentType<{ className?: string }>
}

interface DataTableFacetedFilterProps<TValue extends string> {
  label: string
  options: FacetOption<TValue>[]
  selected: TValue[]
  onChange: (values: TValue[]) => void
  disabled?: boolean
}
```

Perilaku:

- Trigger Button outline dengan label, chevron, dan count badge jika ada selection.
- Popover berisi checkbox list.
- Search input muncul jika opsi lebih dari 8.
- Checkbox toggle menambah/menghapus nilai.
- Footer berisi Clear.
- Popover tetap terbuka saat memilih agar multi-select cepat.
- `aria-label` menyebut nama filter.
- Opsi tanpa hasil menampilkan "No options match".
- Urutan opsi mengikuti konfigurasi modul.
- Tidak ada count per opsi.

Implementasi:

- Popover dari `components/ui/popover`.
- Checkbox dari `components/ui/checkbox`.
- Input pencarian dari `components/ui/input`.
- Tidak memakai `cmdk` untuk menjaga struktur sederhana.
- Audit action memiliki 60+ opsi sehingga search wajib.

### 5.14. DataTableActiveFilters

Komponen baru: `components/data-table/data-table-active-filters.tsx`.

```ts
interface ActiveFilterChip {
  id: string
  label: string
  onRemove: () => void
}

interface DataTableActiveFiltersProps {
  chips: ActiveFilterChip[]
  onClearAll: () => void
}
```

Aturan:

- Render chips di bawah baris toolbar.
- Setiap chip memiliki tombol X dengan `aria-label={`Remove ${label} filter`}`.
- Clear all hanya tampil jika ada lebih dari satu chip.
- Chip menggunakan `Badge` variant outline.
- Container memakai `flex flex-wrap gap-2`.
- Tidak ada overflow horizontal di 320px.

### 5.15. DataTableExportButton

Komponen baru: `components/data-table/data-table-export-button.tsx`.

```ts
interface DataTableExportButtonProps<TData> {
  filename: string
  columns: DataTableColumn<TData>[]
  visibleColumnIds: string[]
  loadRows: () => Promise<TData[]>
  disabled?: boolean
  onExported?: (rowCount: number) => void
}
```

Perilaku:

- Tombol outline dengan icon `Download` dan label "Export CSV".
- Saat proses: label "Exporting...", tombol disabled, spinner icon.
- Error: toast error, tombol kembali aktif.
- Sukses: toast `${count} rows exported to CSV.`
- Kolom yang diekspor hanya kolom visible dan memiliki `meta.exportValue`.
- Urutan kolom mengikuti order tampilan.
- Header memakai `meta.exportLabel` atau header string.
- Nilai `null`/`undefined` menjadi string kosong.
- CSV memakai `toCsv` dan `downloadCsv` Phase 8.
- `filename` tanpa ekstensi; util menambahkan `.csv`.
- Jika tidak ada baris, tombol disabled.
- Jika tidak ada kolom exportable, tombol disabled dengan tooltip.

Helper:

```ts
export function buildExportColumns<TData>(
  columns: DataTableColumn<TData>[],
  visibleColumnIds: string[]
): { key: string; label: string; getValue: (row: TData) => unknown }[]
```

### 5.16. Fetch All Pages

Utility baru: `lib/utils/fetch-all-pages.ts`.

```ts
export const EXPORT_PAGE_SIZE = 100
export const EXPORT_MAX_ROWS = 1000

export async function fetchAllPages<T>(
  fetchPage: (pagination: PaginationParams) => Promise<PaginatedResult<T>>
): Promise<T[]>
```

Aturan:

- Mulai page 1.
- Gunakan `pageSize: 100`, batas maksimum `normalizePagination`.
- Lanjut sampai `totalPages`.
- Hentikan jika rows mencapai `EXPORT_MAX_ROWS`.
- Jika `total` melebihi `EXPORT_MAX_ROWS`, lempar `AppError` code `VALIDATION_ERROR` dengan pesan "Export is limited to 1000 rows."
- Jangan mengembalikan data terpotong tanpa peringatan.
- Urutan dan filter ditentukan callback pemanggil.
- Unit test mencakup satu halaman, banyak halaman, dan limit.

Pemakaian:

```ts
const rows = await fetchAllPages((pagination) =>
  services.users.list(filters, pagination, sort)
)
```

### 5.17. CSV Import Parser

Utility baru: `lib/utils/csv-import.ts`.

```ts
export interface ParsedCsv {
  headers: string[]
  rows: string[][]
}

export function parseCsv(input: string): ParsedCsv
```

Aturan:

- Hapus BOM di awal.
- Dukung LF dan CRLF.
- Dukung quoted cell.
- Dukung escaped quote `""`.
- Dukung comma dan newline di dalam quoted cell.
- Trim header.
- Header lowercase untuk pencocokan.
- Tolak header duplikat.
- Tolak quote tidak tertutup.
- Abaikan baris kosong di akhir.
- Jangan mengabaikan baris dengan jumlah kolom tidak sama; biarkan validator baris melaporkan.
- Tidak ada dependency baru.
- Unit test mencakup quoted comma, escaped quote, CRLF, BOM, dan malformed input.

### 5.18. User Import Dialog

Komponen baru: `features/users/components/user-import-dialog.tsx`.

```ts
interface UserImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImported: () => void
}
```

Format CSV:

```csv
name,email,role,status
Jane Doe,jane@example.com,Manager,active
John Roe,john@example.com,staff,
```

Aturan:

- Header wajib: `name`, `email`, `role`.
- Header opsional: `status`.
- Header tambahan diabaikan.
- Nama role dicocokkan case-insensitive terhadap `Role.name` atau `Role.key`.
- Status kosong menjadi `active`.
- Status valid: `active`, `inactive`, `invited`, `suspended`.
- Maksimal 50 baris data.
- Maksimal 1 MB.
- File harus `.csv` atau MIME `text/csv`/`text/plain`.
- Email dinormalisasi lowercase.
- Daftar email existing dimuat lewat `fetchAllPages` sebelum validasi.
- Duplikat email di file dan di database ditandai invalid.
- Validasi per baris memakai `createUserSchema` setelah role dan status dipetakan.
- Baris invalid tidak menghalangi baris valid.
- Import dijalankan berurutan agar id dan audit deterministik.
- Baris yang gagal saat create dicatat sebagai error dan proses lanjut.
- Dialog tetap terbuka jika ada baris gagal.
- Dialog tertutup dan state reset jika semua baris valid berhasil.
- List users di-refresh melalui `onImported`.
- Notification center di-refresh melalui `emitNotificationsChanged` setelah import.
- Template CSV dapat diunduh dari dialog.
- Template hanya berisi header, tanpa contoh user.
- Tombol import menampilkan jumlah baris valid.
- Tombol import disabled jika tidak ada baris valid atau sedang importing.
- Akses hanya jika `users.create`.
- Setiap create menulis audit log dan actor notification melalui `UserService.create`.
- Tidak ada email nyata atau password.

State dialog:

| State     | UI                                                      |
| --------- | ------------------------------------------------------- |
| Idle      | Drop zone/button pilih file, link template              |
| Reading   | Spinner, kontrol disabled                               |
| Preview   | Ringkasan valid/invalid, tabel preview, tombol import   |
| Importing | Progress "Importing X of Y", kontrol disabled           |
| Partial   | Ringkasan sukses/gagal, daftar error, tombol retry file |
| Complete  | Toast sukses, dialog tertutup                           |

File reading:

- Gunakan `file.text()`.
- Cek `file.size` sebelum membaca.
- Cek jumlah baris setelah parse.
- Jangan menyimpan isi file ke localStorage atau MockDatabase.

### 5.19. Mobile Strategy

- Di bawah `md`, tabel diganti `mobileRow` seperti Phase 7.
- Column resize, reorder, dan visibility hanya memengaruhi tampilan desktop.
- Column menu tetap tersedia di toolbar mobile untuk visibility.
- Facet filter trigger memakai `h-11` di mobile.
- Chip filter wrap, tidak horizontal scroll.
- Export dan import button memakai `h-11` di mobile.
- Dialog import memakai `max-h-[90vh]` dan preview scroll internal.
- Tidak ada overflow halaman di 320px.

### 5.20. Accessibility

- Header sort tetap button dengan `aria-sort` pada `<th>`.
- `aria-sort` hanya dipasang pada kolom sort prioritas pertama.
- Kolom sort lain menyebut prioritas di `aria-label`.
- Resize handle memiliki `aria-label="Resize {column} column"` dan `role="separator"`.
- Column menu memakai menu semantics Base UI.
- Facet filter memakai checkbox semantics.
- Chip remove memiliki label unik.
- Import file input memiliki label.
- Preview error diumumkan melalui `aria-live="polite"`.
- Focus ring konsisten `focus-visible:ring-2`.
- Touch target minimal 44px di mobile.
- Tidak ada informasi yang hanya disampaikan lewat warna.

### 5.21. Table State Documentation

Dokumentasi wajib masuk `COMPONENTS.md`:

- Mode server dan client.
- Siapa pemilik search, filter, sort, page, selection, layout.
- Layout storage key dan schema.
- Column menu behavior.
- Export contract.
- Import contract.
- Batas mobile dan resize.

---

## 6. Module Changes

### 6.1. Users

#### 6.1.1. Filters

```ts
export interface UserFilters {
  search?: string
  status?: UserStatus[]
  roleId?: string[]
}
```

Hook:

```ts
{
  statuses: UserStatus[]
  roleIds: string[]
  setStatuses: (values: UserStatus[]) => void
  setRoleIds: (values: string[]) => void
}
```

Aturan:

- `?roleId=` tetap diterima dan menjadi array satu elemen.
- Clear filters mengosongkan search, statuses, dan roleIds.
- Facet users: Status dan Role.
- Role options berasal dari `useRoleOptions`.
- Status options berasal dari `USER_STATUS_OPTIONS`.
- Toolbar menampilkan chip untuk setiap nilai terpilih.
- Search tetap single input.

#### 6.1.2. Column Layout

- `tableId: "users"`.
- Default visibility semua kolom.
- Kolom Actions tidak dapat disembunyikan.
- Kolom User, Email, Role, Status, Created dapat diatur.
- Resize aktif.
- Multi-sort aktif.

#### 6.1.3. Export

- Tombol di toolbar.
- `loadRows` memanggil `fetchAllPages` dengan filter dan sort aktif.
- Kolom CSV: User, Email, Role, Status, Created.
- Role memakai nama role, bukan id.
- Status memakai label.
- Tanggal memakai `formatDate`.

#### 6.1.4. Import

- Tombol "Import CSV" di PageHeader, hanya jika `users.create`.
- Tombol "Create user" tetap ada.
- Dialog mengikuti §5.18.
- Setelah sukses, list refresh, selection dibersihkan, dan notification center di-refresh.
- Import tidak mengubah role atau permission.

#### 6.1.5. Permission

| Aksi   | Permission     |
| ------ | -------------- |
| Import | `users.create` |
| Export | `users.read`   |
| Layout | Tidak ada      |

### 6.2. Reports

#### 6.2.1. Client Mode

Reports berubah dari server-side menjadi client-side untuk listing.

Hook baru:

```ts
const reports = await fetchAllPages((pagination) =>
  services.reports.list({}, pagination, DEFAULT_SORT)
)
```

Aturan:

- Seluruh report fixture dimuat sekali saat mount.
- Search, type, dan status difilter di client.
- Filter reports tetap single-select.
- DataTable memakai `mode="client"`.
- Pagination ditangani DataTable.
- Sorting dikontrol hook Reports agar export memakai urutan yang sama.
- Hook Reports mengembalikan `sorting` dan `setSorting`.
- Default sorting tetap `createdAt` descending.
- Detail report tetap memanggil service `getById`.
- `?state=empty` dan `?state=error` tetap berfungsi.
- Client mode tidak mengubah fixture atau repository.

Filter helper:

```ts
export function filterReports(
  reports: Report[],
  filters: ReportFilters
): Report[]
```

Aturan:

- `search` memakai `matchesSearch` pada title, description, dan type.
- `type` exact match.
- `status` exact match.
- Tidak ada filter baru.

#### 6.2.2. Column Layout

- `tableId: "reports"`.
- Kolom Actions tidak dapat disembunyikan.
- Multi-sort aktif.
- Resize aktif.

#### 6.2.3. Export

- Tombol di toolbar.
- Tombol hanya dirender jika `reports.export`.
- `loadRows` mengembalikan filtered rows yang sudah diurutkan sesuai sorting aktif.
- Kolom CSV: Report, Type, Period, Rows, Status, Created.
- Export mengikuti filter dan sort aktif, tetapi tidak mengikuti pagination.
- Per-report export Phase 8 tetap ada dan tidak berubah.

### 6.3. Support

#### 6.3.1. Filters

```ts
export interface SupportFilters {
  search?: string
  status?: TicketStatus[]
  priority?: TicketPriority[]
  category?: TicketCategory[]
}
```

Hook:

```ts
{
  statuses: TicketStatus[]
  priorities: TicketPriority[]
  categories: TicketCategory[]
  setStatuses: (values: TicketStatus[]) => void
  setPriorities: (values: TicketPriority[]) => void
  setCategories: (values: TicketCategory[]) => void
}
```

Aturan:

- Facet status, priority, dan category.
- Opsi dari `TICKET_STATUS_OPTIONS`, `TICKET_PRIORITY_OPTIONS`, `TICKET_CATEGORY_OPTIONS`.
- Search tetap single input.
- Chip individual dan Clear all.
- `?state` tetap berfungsi.

#### 6.3.2. Column Layout

- `tableId: "support"`.
- Kolom Actions tidak dapat disembunyikan.
- Multi-sort aktif.
- Resize aktif.

#### 6.3.3. Export

- Tombol di toolbar.
- `loadRows` memanggil `fetchAllPages` dengan filter dan sort aktif.
- Kolom CSV: Ticket (ID dan subject), Requester, Assignee, Status, Priority, Category, Updated.
- Requester dan assignee memakai nama.
- Status, priority, dan category memakai label.
- Tanggal memakai `formatDate`.

#### 6.3.4. Permission

| Aksi   | Permission     |
| ------ | -------------- |
| Export | `support.read` |
| Layout | Tidak ada      |

### 6.4. Audit Logs

#### 6.4.1. Filters

```ts
export interface AuditLogFilters {
  search?: string
  actorId?: string[]
  action?: string[]
  entityType?: string
  from?: string
  to?: string
}
```

Aturan:

- Action dan actor menjadi multi-select facet.
- Entity type dan date range tetap single.
- Facet action memakai `AUDIT_ACTIONS`.
- Facet actor memakai `useUserOptions`.
- Audit action search wajib karena opsi banyak.
- Chip individual dan Clear all.
- Repository memakai `includes`.
- Tidak ada multi-sort, column controls, atau export baru.

### 6.5. Roles, Files, Notifications

- Tidak ada perubahan UI.
- DataTable baru harus backward compatible.
- Bulk action users tetap berfungsi.
- File grid/list tetap berfungsi.
- Notification table tetap berfungsi.
- Regression browser QA wajib untuk ketiga modul.

---

## 7. Data Contracts & Filter Changes

### 7.1. Type Changes

| File                                           | Perubahan                                                     |
| ---------------------------------------------- | ------------------------------------------------------------- |
| `features/users/types/user.types.ts`           | `UserFilters.status` dan `roleId` menjadi array               |
| `features/support/types/support.types.ts`      | `SupportFilters.status`, `priority`, `category` menjadi array |
| `features/audit-logs/types/audit-log.types.ts` | `AuditLogFilters.actorId` dan `action` menjadi array          |
| `features/reports/types/report.types.ts`       | Tidak berubah                                                 |

### 7.2. Repository Changes

```ts
// users
;(!filters.roleId?.length || filters.roleId.includes(user.roleId)) &&
  (!filters.status?.length || filters.status.includes(user.status))(
    // support
    !filters.status?.length || filters.status.includes(ticket.status)
  ) &&
  (!filters.priority?.length || filters.priority.includes(ticket.priority)) &&
  (!filters.category?.length || filters.category.includes(ticket.category))(
    // audit
    !filters.actorId?.length || filters.actorId.includes(log.actorId)
  ) &&
  (!filters.action?.length || filters.action.includes(log.action))
```

Aturan:

- Array kosong berarti tidak ada filter.
- `undefined` berarti tidak ada filter.
- Urutan nilai tidak memengaruhi hasil.
- Duplikat nilai diabaikan oleh `includes`.
- Sort tetap memakai `applySort`.
- Pagination tetap memakai `normalizePagination`.
- Tidak ada perubahan signature service.

### 7.3. Hook Changes

| Hook                | Perubahan                                                               |
| ------------------- | ----------------------------------------------------------------------- |
| `useUsers`          | State array, setter array, `loadAllRows` untuk export, multi-sort       |
| `useSupportTickets` | State array, setter array, `loadAllRows` untuk export, multi-sort       |
| `useAuditLogs`      | State action/actor array, setter array                                  |
| `useReports`        | Load semua fixture, filter client-side, sorting terkontrol untuk export |

### 7.4. Load All Rows Contract

Hook users dan support menambahkan:

```ts
loadAllRows: () => Promise<User[] | SupportTicketListRow[]>
```

Aturan:

- Memakai `fetchAllPages`.
- Memakai filter dan sort aktif.
- Tidak mengubah state hook.
- Tidak memicu loading UI tabel.
- Error dilempar ke pemanggil.
- Export button menangani error dan toast.

### 7.5. URL Compatibility

| Parameter      | Perilaku                        |
| -------------- | ------------------------------- |
| `?roleId=`     | Menjadi `roleIds: [roleId]`     |
| `?state=`      | Tetap untuk empty/error preview |
| `?tab=`        | Billing, tidak berubah          |
| Parameter lain | Tidak ada sinkronisasi URL      |

### 7.6. Backward Compatibility Checklist

- [x] Tabel tanpa layout hook tetap render normal.
- [x] Tabel tanpa `onSortingChange` tidak menampilkan sort aktif.
- [x] Tabel tanpa selection tidak menampilkan checkbox.
- [x] Tabel server lama tetap memakai manual pagination/sort.
- [x] Roles sorting tetap satu kolom.
- [x] Files grid/list tetap berfungsi.
- [x] Notifications pagination tetap berfungsi.

---

## 8. Permissions, Routes & Navigation

### 8.1. Permission

Tidak ada permission baru. Total tetap 25.

| Capability     | Permission        |
| -------------- | ----------------- |
| Users import   | `users.create`    |
| Users export   | `users.read`      |
| Reports export | `reports.export`  |
| Support export | `support.read`    |
| Audit facet    | `audit_logs.read` |
| Column layout  | Tidak ada         |

### 8.2. Role Matrix

| Role        | Import users | Export users | Export support | Export reports | Facet audit |
| ----------- | ------------ | ------------ | -------------- | -------------- | ----------- |
| Super Admin | Ya           | Ya           | Ya             | Ya             | Ya          |
| Admin       | Ya           | Ya           | Ya             | Ya             | Ya          |
| Manager     | Tidak        | Ya           | Ya             | Ya             | Tidak       |
| Staff       | Tidak        | Ya           | Ya             | Tidak          | Tidak       |
| Viewer      | Tidak        | Ya           | Ya             | Tidak          | Ya          |
| Auditor     | Tidak        | Ya           | Tidak          | Tidak          | Ya          |

Catatan:

- Matriks mengikuti permission fixture yang ada.
- Import button tetap disembunyikan jika `users.create` tidak ada.
- Export reports disembunyikan jika `reports.export` tidak ada.
- Export button disembunyikan jika route tidak dapat diakses.
- Tidak ada hardcode role di komponen.

### 8.3. Routes & Navigation

- Tidak ada route baru.
- Tidak ada navigation item baru.
- Import adalah dialog di `/users`.
- Layout tidak menambah query string.
- Export tidak menambah route.

---

## 9. Mock Data & Persistence

### 9.1. MockDatabase

Tidak ada perubahan:

- Tidak ada collection baru.
- Tidak ada sequence baru.
- Tidak ada schema persistence baru.
- Tidak ada fixture baru.
- Import memakai users collection yang ada.
- Export hanya membaca data.
- Facet hanya membaca data.
- Reports client mode memakai fixture yang ada.

### 9.2. Persistence

| Data          | Storage      | Reset                   |
| ------------- | ------------ | ----------------------- |
| Users         | MockDatabase | Reload sesuai mode mock |
| Support       | MockDatabase | Reload sesuai mode mock |
| Audit         | MockDatabase | Reload sesuai mode mock |
| Reports       | Fixture      | Selalu deterministic    |
| Layout kolom  | localStorage | Reset manual atau clear |
| Import file   | Memory       | Dialog close            |
| Search/filter | React state  | Reload                  |
| Selection     | React state  | Query change/reload     |

### 9.3. Import Side Effects

Setiap user valid:

1. `UserService.create` validasi schema.
2. Cek role.
3. Cek email unik.
4. Insert user.
5. Audit `user.created`.
6. Actor notification.
7. Refresh list.

Konsekuensi:

- Import 50 user menghasilkan 50 audit log dan 50 notification.
- Ini diterima sebagai trade-off demo.
- Jika notification dianggap terlalu ramai, pengurangan menjadi perubahan terpisah, bukan bagian Phase 9.

### 9.4. Layout Persistence

- Key berisi `tableId`, bukan user id.
- Layout berlaku untuk semua role di browser yang sama.
- Layout tidak dikirim ke server.
- Layout tidak memengaruhi export pada modul yang tidak memakai layout hook.

---

## 10. State, Feedback & QA States

### 10.1. DataTable States

| State      | Trigger                       | UI                                        |
| ---------- | ----------------------------- | ----------------------------------------- |
| Initial    | Mount                         | Skeleton jika loading, otherwise data     |
| Loading    | Fetch/refresh                 | Skeleton rows, pagination disabled        |
| Empty      | Total 0 tanpa filter          | EmptyState dengan action jika ada         |
| No results | Total 0 dengan filter         | NoResultsState + Clear filters            |
| Error      | Service error                 | ErrorState + Retry                        |
| Populated  | Data tersedia                 | Rows + pagination                         |
| Filtered   | Search/facet aktif            | Chips + no-result handling                |
| Selected   | Row selection                 | Bulk bar + selected rows                  |
| Disabled   | Permission tidak ada          | Aksi disembunyikan, selection tidak aktif |
| Partial    | Sebagian data berhasil dimuat | Toast warning, data yang ada tetap tampil |

### 10.2. Facet States

| State        | UI                                  |
| ------------ | ----------------------------------- |
| No selection | Trigger label + "All"               |
| Selected     | Trigger count badge + chips         |
| Search empty | "No options match"                  |
| Disabled     | Trigger disabled                    |
| Filtered     | Chip removal dan Clear all tersedia |

### 10.3. Column Menu States

| State         | UI                                   |
| ------------- | ------------------------------------ |
| Default       | Semua kolom visible                  |
| Hidden        | Checkbox unchecked, kolom hilang     |
| Reordered     | Urutan berubah, tombol tepi disabled |
| Resized       | Lebar tersimpan                      |
| Reset         | Default layout                       |
| Loading       | Menu disabled                        |
| Storage error | Default layout, tanpa crash          |

### 10.4. Export States

| State     | UI                                  |
| --------- | ----------------------------------- |
| Idle      | Tombol aktif                        |
| Exporting | Tombol disabled, label Exporting... |
| Empty     | Tombol disabled                     |
| Error     | Toast error                         |
| Success   | Toast jumlah baris                  |
| Limit     | Toast error "Export is limited..."  |

### 10.5. Import States

| State        | UI                                 |
| ------------ | ---------------------------------- |
| Idle         | Pilih file, template               |
| Reading      | Spinner                            |
| Invalid file | Error file-level                   |
| Preview      | Tabel valid/invalid                |
| Importing    | Progress                           |
| Partial      | Error list, tombol pilih file lagi |
| Complete     | Toast dan dialog tertutup          |
| Denied       | Tombol import tidak dirender       |

### 10.6. QA Preview

- `?state=empty` tetap berfungsi untuk users, reports, support, audit.
- `?state=error` tetap berfungsi.
- Filter dan facet tidak boleh menghilangkan preview state.
- Setelah import, `?state` tidak berubah.

---

## 11. Visual, Responsive & Accessibility

### 11.1. Visual

- Toolbar tetap memakai border bawah dan padding Phase 7.
- Facet trigger memakai Button outline, tinggi 36px desktop dan 44px mobile.
- Chip memakai Badge outline dengan tombol X kecil.
- Column menu memakai Popover/Dropdown dengan lebar 18rem.
- Resize handle berupa garis 2px saat hover/active.
- Header sort priority memakai badge bulat kecil.
- Export button memakai icon Download.
- Import dialog memakai layout Phase 7: header, body scroll, footer actions.
- Preview table memakai zebra ringan dan status badge.
- Tidak ada warna baru di luar token semantic.

### 11.2. Responsive

| Viewport | Perilaku                                                              |
| -------- | --------------------------------------------------------------------- |
| 320px    | Mobile card, toolbar wrap, facet popover full-width-safe, no overflow |
| 375px    | Sama, tombol 44px                                                     |
| 390px    | Sama                                                                  |
| 768px    | Table tampil, resize handle tersedia, toolbar wrap                    |
| 1024px   | Column menu label tampil, facet sejajar                               |
| 1280px   | Toolbar satu baris                                                    |
| 1440px   | Layout penuh                                                          |
| 1920px   | Tidak ada stretching berlebihan                                       |

Aturan:

- Tidak ada horizontal overflow di `documentElement`.
- Table container boleh scroll horizontal terkontrol.
- Facet popover tidak boleh keluar viewport.
- Dialog import tidak boleh melebihi `90vh`.

### 11.3. Accessibility

- Sort button memiliki label dinamis.
- Multi-sort memiliki prioritas di aria label.
- Column menu trigger memiliki label.
- Checkbox facet memiliki label.
- Resize handle memiliki role dan label.
- Chip remove memiliki label unik.
- File input memiliki label.
- Error import diumumkan.
- Focus trap dialog mengikuti primitive Base UI.
- Escape menutup popover/dialog.
- Tab order logis.
- Touch target 44px di mobile.
- Tidak ada `aria-hidden` pada kontrol fokus.

### 11.4. Keyboard

| Kontrol        | Keyboard                                  |
| -------------- | ----------------------------------------- |
| Sort header    | Enter/Space; Shift+Enter/Space multi-sort |
| Column menu    | Enter/Space, arrow keys, Escape           |
| Facet trigger  | Enter/Space, Escape                       |
| Facet checkbox | Space                                     |
| Chip remove    | Enter/Space                               |
| Dialog import  | Tab, Shift+Tab, Escape                    |

---

## 12. File Plan

### 12.1. New Files

| File                                                  | Isi                                       |
| ----------------------------------------------------- | ----------------------------------------- |
| `components/data-table/use-data-table-layout.ts`      | Layout state, sanitasi, localStorage      |
| `components/data-table/data-table-column-menu.tsx`    | Visibility, reorder, reset, clear sort    |
| `components/data-table/data-table-faceted-filter.tsx` | Facet popover multi-select                |
| `components/data-table/data-table-active-filters.tsx` | Chip filter aktif                         |
| `components/data-table/data-table-export-button.tsx`  | Export CSV button                         |
| `components/data-table/table-layout-schema.ts`        | Zod schema layout                         |
| `lib/utils/fetch-all-pages.ts`                        | Fetch semua halaman dengan limit          |
| `lib/utils/csv-import.ts`                             | CSV parser                                |
| `features/reports/utils/report-filter.ts`             | Filter dan sort reports client-side       |
| `features/users/components/user-import-dialog.tsx`    | Dialog import users                       |
| `features/users/utils/user-import.ts`                 | Parse, map, validasi baris import         |
| `features/users/utils/user-export.ts`                 | Mapping export users                      |
| `features/support/utils/support-export.ts`            | Mapping export support                    |
| `features/reports/utils/report-export.ts`             | Mapping export reports                    |
| `tests/unit/core/table-layout.test.ts`                | Layout schema dan sanitasi                |
| `tests/unit/core/csv-import.test.ts`                  | CSV parser                                |
| `tests/unit/core/user-import.test.ts`                 | Validasi baris import                     |
| `tests/unit/core/fetch-all-pages.test.ts`             | Fetch all pages                           |
| `tests/unit/core/data-table-export.test.ts`           | Export column mapping                     |
| `tests/integration/core/data-experience.test.ts`      | Filter array, client reports, export rows |

### 12.2. Modified Files

| File                                                            | Perubahan                                   |
| --------------------------------------------------------------- | ------------------------------------------- |
| `components/data-table/data-table.tsx`                          | Mode client/server, fitur kolom, multi-sort |
| `components/data-table/data-table-column-header.tsx`            | Sort priority, resize handle                |
| `components/data-table/data-table-pagination.tsx`               | Tidak berubah, dicek regresi                |
| `features/users/types/user.types.ts`                            | Filter array                                |
| `features/users/repositories/user.repository.ts`                | Signature filter array                      |
| `infrastructure/repositories/mock/user.mock-repository.ts`      | Filter `includes`                           |
| `features/users/hooks/use-users.ts`                             | State array, loadAllRows                    |
| `features/users/components/user-toolbar.tsx`                    | Facets, chips, column menu, export          |
| `features/users/components/user-management.tsx`                 | Layout hook, export, import                 |
| `features/users/components/user-table.tsx`                      | Meta export                                 |
| `features/support/types/support.types.ts`                       | Filter array                                |
| `features/support/repositories/support.repository.ts`           | Signature filter array                      |
| `infrastructure/repositories/mock/support.mock-repository.ts`   | Filter `includes`                           |
| `features/support/hooks/use-support-tickets.ts`                 | State array, loadAllRows                    |
| `features/support/components/support-toolbar.tsx`               | Facets, chips, column menu, export          |
| `features/support/components/support-center.tsx`                | Layout hook, export                         |
| `features/support/components/support-ticket-table.tsx`          | Meta export                                 |
| `features/audit-logs/types/audit-log.types.ts`                  | Filter array action/actor                   |
| `features/audit-logs/repositories/audit-log.repository.ts`      | Signature filter array                      |
| `infrastructure/repositories/mock/audit-log.mock-repository.ts` | Filter `includes`                           |
| `features/audit-logs/hooks/use-audit-logs.ts`                   | State array action/actor                    |
| `features/audit-logs/components/audit-log-toolbar.tsx`          | Facets dan chips                            |
| `features/audit-logs/components/audit-log-management.tsx`       | Props filter array                          |
| `features/reports/hooks/use-reports.ts`                         | Client mode, load all, filter               |
| `features/reports/components/report-management.tsx`             | DataTable client, layout, export            |
| `features/reports/components/report-toolbar.tsx`                | Column menu, export                         |
| `features/reports/components/report-table.tsx`                  | Meta export                                 |
| `docs/COMPONENTS.md`                                            | DataTable API dan state matrix              |
| `docs/ARCHITECTURE.md`                                          | Mode, export, import, layout                |
| `docs/DESIGN.md`                                                | Column menu, facet, chip, resize            |
| `docs/IMPLEMENTATION_PLAN.md`                                   | Status, task, verification, changelog       |
| `docs/DEVELOPMENT.md`                                           | Catatan testing dan QA jika perlu           |
| `README.md`                                                     | Fitur data experience                       |

### 12.3. Files Not Changed

- `infrastructure/mock/store/mock-database.types.ts`.
- `infrastructure/mock/persistence/snapshot.schema.ts`.
- `infrastructure/mock/datasets/*`.
- `features/roles/types/role.types.ts`.
- `features/auth/**`.
- `app/**`.
- `composition/container.ts`.
- `components/ui/**` kecuali perbaikan bug yang ditemukan saat implementasi.

---

## 13. Testing

### 13.1. Unit Test

| Test                        | Cakupan                                                      |
| --------------------------- | ------------------------------------------------------------ |
| `table-layout.test.ts`      | Schema valid/invalid, sanitasi order, minimal visible, reset |
| `csv-import.test.ts`        | BOM, CRLF, quoted comma, escaped quote, malformed            |
| `user-import.test.ts`       | Header, role mapping, status default, duplicate, partial     |
| `fetch-all-pages.test.ts`   | Satu halaman, banyak halaman, limit, error                   |
| `data-table-export.test.ts` | Visible columns, exportValue, header fallback, empty         |
| `report-filter.test.ts`     | Search, type, status, kombinasi                              |

### 13.2. Integration Test

| Test                          | Cakupan                                                   |
| ----------------------------- | --------------------------------------------------------- |
| Users filter array            | Status, role, kombinasi, empty array                      |
| Support filter array          | Status, priority, category, kombinasi                     |
| Audit filter array            | Action, actor, kombinasi                                  |
| Reports client load           | `fetchAllPages` mengembalikan 8 fixture                   |
| Export rows                   | Filter dan sort aktif diterapkan                          |
| Import service flow           | Valid rows dibuat, invalid rows tidak, audit/notification |
| Existing Phase 7/8 regression | CRUD users, support write, report detail, audit detail    |

### 13.3. Manual Browser QA

Akun demo:

- Super Admin.
- Admin.
- Manager.
- Staff.
- Viewer.

Catatan: role Auditor tidak memiliki akun demo login. Matriks permission Auditor diverifikasi lewat fixture role, bukan browser login.

Modul:

- `/users`.
- `/reports`.
- `/support`.
- `/audit-logs`.
- `/roles`.
- `/files`.
- `/notifications`.

Skenario:

1. Login 5 akun demo.
2. Users: search, facet status/role, multi-sort, hide column, move column, resize, reload, export, import valid, import partial, import invalid.
3. Reports: filter type/status, multi-sort, pagination client, hide/move/resize, export, detail.
4. Support: facet status/priority/category, multi-sort, column controls, export, detail.
5. Audit: facet action/actor, chip removal, date range, detail.
6. Roles: sort, pagination, create/edit/permission matrix.
7. Files: grid/list, upload, preview, delete.
8. Notifications: read/unread, pagination.
9. Empty/error preview untuk users, reports, support, audit.
10. Responsive 320, 375, 390, 768, 1024, 1280, 1440, 1920.
11. Light/dark.
12. No console error.
13. No horizontal overflow.
14. Layout persistence setelah reload.
15. Layout reset.
16. Import 50 baris batas.
17. Export 1000 baris limit tidak tercapai dengan fixture.

### 13.4. Commands

```bash
bun run format
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
```

Tidak ada command baru.

### 13.5. Test Count

Jumlah test final dicatat setelah implementasi. Jangan mengklaim angka sebelum `bun run test` dijalankan.

---

## 14. Implementation Order

1. **DataTable foundation**
   - Feature registration.
   - Mode union.
   - Client row models.
   - Multi-sort.
   - Column state dan resize.
   - Regression semua consumer.

2. **Layout hook dan menu**
   - Schema Zod.
   - Persistensi localStorage.
   - Sanitasi.
   - Column menu.
   - Unit test.

3. **Facet foundation**
   - Faceted filter.
   - Active filter chips.
   - Keyboard/a11y.

4. **Users**
   - Filter array.
   - Toolbar dan chips.
   - Layout, multi-sort, export.
   - Unit/integration test filter.

5. **Users import**
   - CSV parser.
   - Validasi dan mapping.
   - Dialog.
   - Partial success.
   - Test.

6. **Reports client mode**
   - Load all fixture.
   - Filter client.
   - DataTable client.
   - Layout dan export.
   - Test.

7. **Support**
   - Filter array.
   - Facet dan chips.
   - Layout, multi-sort, export.
   - Test.

8. **Audit**
   - Filter action/actor array.
   - Facet dan chips.
   - Test.

9. **Regression**
   - Roles, Files, Notifications.
   - Users bulk action.
   - Empty/error states.
   - Mobile/light/dark.

10. **Quality gate**
    - Format.
    - Lint.
    - Typecheck.
    - Test.
    - Build.

11. **Browser QA**
    - Matriks §13.3.
    - Perbaiki temuan.
    - Ulangi quality gate.

12. **Documentation**
    - Update dokumen terkait.
    - Tandai Phase 9 selesai setelah verifikasi.

---

## 15. Verification & Acceptance

### 15.1. Acceptance Mapping

| Acceptance Phase 9            | Implementasi                             | Bukti                     |
| ----------------------------- | ---------------------------------------- | ------------------------- |
| Table dipakai minimal 3 modul | Users, Reports, Support + tabel existing | Route dan QA              |
| Client/server mode berfungsi  | Reports client; Users/Support server     | Test dan browser QA       |
| Bulk action dan confirmation  | Users bulk action Phase 7 dipertahankan  | Regression QA             |
| CSV export                    | Users, Reports, Support                  | Download file dan cek isi |
| Mobile tidak overflow         | Mobile card, toolbar wrap, chip wrap     | QA 320-390                |
| Loading/empty/error/no-result | DataTable states dan `?state`            | QA                        |

### 15.2. Definition of Done

- [x] DataTable mode client dan server lulus typecheck.
- [x] Multi-sort bekerja di users, reports, support.
- [x] Column visibility bekerja dan tidak bisa menyembunyikan semua kolom.
- [x] Column ordering bekerja dan kolom aksi tetap terakhir.
- [x] Column resizing bekerja di desktop.
- [x] Layout bertahan setelah reload.
- [x] Reset layout mengembalikan default.
- [x] Facet users, support, audit bekerja multi-select.
- [x] Chip filter dapat dihapus individual.
- [x] Export users, reports, support mengunduh CSV valid.
- [x] Import users valid, partial, dan invalid bekerja.
- [x] Import hanya terlihat untuk `users.create`.
- [x] Tabel lama tidak regresi.
- [x] Empty/error/no-result tetap benar.
- [x] 320-1440 tanpa overflow.
- [x] Light/dark konsisten.
- [x] Tidak ada console error.
- [x] `format:check`, `lint`, `typecheck`, `test`, `build` lulus.
- [x] Dokumentasi disinkronkan.
- [x] Tidak ada commit/push tanpa permintaan.

### 15.3. Verification Notes

- Jangan menandai task selesai sebelum dijalankan.
- Catat test count aktual.
- Catat browser QA.
- Catat trade-off jika ada penyimpangan.
- Hentikan server QA setelah selesai.

---

## 16. Documentation Updates

| Dokumen                  | Update                                                           |
| ------------------------ | ---------------------------------------------------------------- |
| Spec ini                 | Status menjadi `Implemented - Verified` setelah QA               |
| `IMPLEMENTATION_PLAN.md` | Status Phase 9, task checkbox, verification, changelog           |
| `COMPONENTS.md`          | DataTable API, mode, state ownership, column menu, facet, export |
| `ARCHITECTURE.md`        | Client/server mode, layout persistence, export, import           |
| `DESIGN.md`              | Visual column menu, chip, facet, resize, dialog import           |
| `DEVELOPMENT.md`         | Catatan QA table state dan import jika diperlukan                |
| `README.md`              | Fitur data experience                                            |

Aturan:

- Jangan menyalin daftar phase ke dokumen lain.
- Semua dokumen merujuk ke `IMPLEMENTATION_PLAN.md`.
- Angka test hanya ditulis setelah dijalankan.
- Link relatif harus valid.
- Prettier untuk markdown dijalankan sebelum selesai.

---

## 17. Risks & Trade-offs

| Risiko / Trade-off              | Dampak                         | Mitigasi                                                 |
| ------------------------------- | ------------------------------ | -------------------------------------------------------- |
| DataTable regression            | 7 consumer terdampak           | Prop baru opsional, regression QA semua tabel            |
| Filter array breaking change    | Service/test lama gagal        | Update tipe, repository, hook, test dalam satu perubahan |
| Hydration mismatch layout       | UI flicker/error               | Baca localStorage di effect, render default dulu         |
| Layout storage corrupt          | Tabel error                    | Zod sanitasi, fallback default, hapus storage corrupt    |
| Export 1000 baris               | Data besar terpotong           | Lempar error, jangan silent truncate                     |
| Import notification spam        | 50 notification per import     | Batas 50, trade-off disetujui                            |
| Import partial                  | Data setengah jadi             | Preview dan error list jelas, toast ringkasan            |
| Resize tidak keyboard/touch     | A11y terbatas                  | Nonaktif di mobile, batas didokumentasikan               |
| Column reorder tanpa drag       | Kurang natural                 | Menu keyboard-accessible, tanpa dependency               |
| Reports client hanya 8 fixture  | Tidak menguji data besar       | Batas 1000 dan dokumentasi                               |
| Facet tanpa count               | User tidak tahu jumlah         | Tidak menyesatkan; count bisa jadi phase lanjutan        |
| Tidak ada URL sync              | Link tidak shareable           | Konsisten dengan state lokal Phase 7-8                   |
| Component test belum ada        | UI logic tidak teruji otomatis | Browser QA; RTL tetap Phase 11                           |
| Import memakai create per baris | Lambat untuk 50 baris          | Mock data kecil, sequential untuk determinisme           |

---

## 18. Review Notes

- Tidak ada pertanyaan terbuka. Semua keputusan sudah dikonfirmasi.
- Tidak ada dependency baru.
- Tidak ada permission baru.
- Tidak ada route baru.
- Tidak ada perubahan MockDatabase.
- Scope audit sengaja dibatasi ke facet.
- Export memakai visible columns; perilaku ini harus dijelaskan di UI/documentation.
- Import per baris menghasilkan audit dan notification per user; ini bukan bug.
- Client mode Reports memproses filter di hook dan sort/page di DataTable; ini perlu dijelaskan di state documentation.

---

## 19. Implementation Notes

Status: implemented dan diverifikasi pada 2026-12-11.

### 19.1. Verification

- `format:check`: lulus.
- `lint`: lulus tanpa warning.
- `typecheck`: lulus.
- `test`: 294 unit/integration test, 71 file, lulus.
- `build`: lulus.
- Browser QA: 5 akun demo.
- Routes: dashboard, users, roles, notifications, settings, analytics, reports, report detail, files, billing tabs, audit logs, support, support detail.
- Responsive: 320, 390, 768, 1440 tanpa horizontal overflow.
- Light dan dark: lulus.
- Console error: tidak ada.
- Users: facet Status/Role, multi-sort, column visibility/order/resize, layout persistence, export 50 baris, import valid/partial/invalid.
- Reports: client mode, filter, multi-sort, column visibility, export visible columns.
- Support: facet Status/Priority/Category, export, detail.
- Audit: facet Action/Actor dan chip filter.
- Empty/error: users, reports, support, audit.
- Regression: roles, files, notifications, users bulk action.

### 19.2. Deviasi

- Support table mendapat kolom Assignee agar CSV support memuat assignee dan queue lebih informatif. Default visibility support diperbarui.
- Reports export memakai permission `reports.export`, bukan `reports.read`.
- Role key pada contoh CSV memakai key aktual, misalnya `staff`, bukan `role_staff`.
- `DataTable` client sorting untuk Reports dikontrol hook agar urutan CSV sama dengan urutan tabel.
- Auditor tidak dapat diuji lewat login karena tidak ada akun demo Auditor; permission diverifikasi lewat fixture.

### 19.3. Review Fixes

- Body table memakai `getVisibleCells()` agar kolom tersembunyi tidak merusak alignment.
- Client pagination memakai effective page index dan `autoResetPageIndex` tanpa `autoResetAll`.
- `aria-sort` hanya dipasang pada primary sort.
- Layout storage read/remove dibungkus try/catch.
- Reports memakai `sortFn: "text"` dan comparator export yang sama.
- Import menerima file CSV berdasarkan extension atau MIME.
- Touch target chip filter dan reorder button dinaikkan ke 44px di mobile.
- CSV support mengekspor ticket ID dan subject dalam kolom Ticket.
- Test export rows dan import service flow ditambahkan.

### 19.4. Catatan

- Layout kolom disimpan per browser, bukan per user.
- Import 50 baris menghasilkan 50 audit log dan 50 notification. Diterima sebagai trade-off demo.
- Export dibatasi 1000 baris dan melempar error, bukan truncation.
- Resize tidak tersedia untuk keyboard/touch dan disembunyikan di bawah `md`.
- Mobile memakai `mobileRow`; column visibility tidak mengubah mobile row.
- Reports client mode memuat 8 fixture sekaligus.
- Browser QA memakai Playwright MCP, bukan E2E test permanen.
- Server QA dihentikan setelah verifikasi.
