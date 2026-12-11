# COMPONENTS.md

**Universal Admin Dashboard — Component Catalog**

| Metadata            | Detail                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| Dokumen             | Component Catalog                                                                                  |
| Produk              | Universal Admin Dashboard                                                                          |
| Versi dokumen       | 1.0.0                                                                                              |
| Versi produk        | 0.0.1                                                                                              |
| Status              | Target Specification                                                                               |
| Bahasa              | Indonesia                                                                                          |
| Terakhir diperbarui | 2026-12-11                                                                                         |
| Dokumen terkait     | [DESIGN.md](./DESIGN.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [DEVELOPMENT.md](./DEVELOPMENT.md) |

Dokumen ini adalah katalog komponen shared: tanggung jawab, props, varian, state, accessibility, dan status.

Nilai visual ada di [DESIGN.md](./DESIGN.md). Penempatan folder dan aturan dependency ada di [ARCHITECTURE.md](./ARCHITECTURE.md).

## Status Legend

| Status      | Arti                                    |
| ----------- | --------------------------------------- |
| `Installed` | Ada di repo saat ini                    |
| `Planned`   | Target, belum diimplementasikan         |
| `Optional`  | Ditambahkan hanya jika kebutuhan muncul |

## Daftar Isi

1. Purpose & Ownership
2. Installed Components
3. UI Primitives
4. Layout Components
5. Navigation Components
6. Data Display Components
7. Form Components
8. Overlay Components
9. Feedback Components
10. Theme Components
11. Feature Components
12. Component Conventions
13. Accessibility Checklist
14. Component Acceptance

---

## 1. Purpose & Ownership

- `components/` hanya berisi komponen shared lintas fitur.
- Komponen domain spesifik berada di `features/<domain>/components/`.
- Komponen shared tidak boleh bergantung pada feature.
- Komponen presentational tidak mengakses repository.
- Variasi visual memakai variant system, bukan duplikasi komponen.
- Semua komponen memakai semantic token dari DESIGN.
- Komponen yang membutuhkan interaksi memakai Client Component boundary.

---

## 2. Installed Components

### 2.1. Button

| Field       | Detail                     |
| ----------- | -------------------------- |
| Status      | Installed                  |
| Path        | `components/ui/button.tsx` |
| Primitive   | `@base-ui/react/button`    |
| Variant API | `class-variance-authority` |
| Export      | `Button`, `buttonVariants` |

Props:

```ts
type ButtonProps = ButtonPrimitive.Props & VariantProps<typeof buttonVariants>
```

Variants:

- `default`
- `outline`
- `secondary`
- `ghost`
- `destructive`
- `link`

Sizes:

- `default`
- `xs`
- `sm`
- `lg`
- `icon`
- `icon-xs`
- `icon-sm`
- `icon-lg`

States:

- Default.
- Hover.
- Focus-visible.
- Active.
- Disabled.
- Invalid (`aria-invalid`).

Accessibility:

- Label teks untuk button biasa.
- Icon-only wajib punya `aria-label` atau accessible name.
- Loading state harus menonaktifkan interaksi dan memberi status.
- Jangan memakai `div` sebagai button.

Catatan:

- Komponen memakai Base UI, bukan Radix.
- Jangan mengasumsikan `asChild`. Ikuti API `render` Base UI yang dihasilkan shadcn.
- Semua komponen memakai `cn` dari `@/lib/utils`.

### 2.2. ThemeProvider

| Field      | Detail                                     |
| ---------- | ------------------------------------------ |
| Status     | Installed                                  |
| Path       | `components/theme/theme-provider.tsx`      |
| Appearance | `components/theme/appearance-provider.tsx` |
| Dependency | `next-themes`, Appearance Context          |

Behavior:

- `attribute="class"`.
- `defaultTheme="system"`.
- `enableSystem`.
- `disableTransitionOnChange`.
- Menyediakan hotkey `D` untuk toggle light/dark.
- Hotkey diabaikan saat fokus di input, textarea, select, atau contenteditable.
- Hotkey diabaikan saat ada `metaKey`, `ctrlKey`, atau `altKey`.
- `AppearanceProvider` menyimpan preset, accent, radius, dan density.
- `AppearanceProvider` menerapkan draft preview dan mendukung apply/cancel/reset.

Props:

```ts
React.ComponentProps<typeof NextThemesProvider>
```

Accessibility:

- Hotkey bukan satu-satunya cara mengganti theme.
- Theme switcher tetap harus tersedia di UI.
- Jangan menyebabkan hydration mismatch.

### 2.3. cn Utility

| Field      | Detail         |
| ---------- | -------------- |
| Status     | Installed      |
| Path       | `lib/utils.ts` |
| Dependency | package `cn`   |

```ts
import { cn } from "@/lib/utils"
```

Aturan:

- Semua komponen baru memakai `@/lib/utils`.
- Jangan mengimpor langsung dari package `cn`.
- Jangan menambahkan `clsx`/`tailwind-merge` terpisah; package `cn` sudah menjadi utility proyek.

---

## 3. UI Primitives

| Component     | Responsibility            | Key props                                               | Variants / states                                                | Status    | Phase |
| ------------- | ------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------- | --------- | ----- |
| `Input`       | Single-line input         | `type`, `value`, `onChange`, `disabled`, `aria-invalid` | Default, focus, error, disabled                                  | Installed | 2     |
| `Textarea`    | Multi-line input          | `rows`, `value`, `onChange`                             | Default, focus, error, disabled                                  | Installed | 2     |
| `Select`      | Option selection          | `value`, `onValueChange`, `items`                       | Default, open, disabled                                          | Installed | 2     |
| `Checkbox`    | Boolean/multi-select      | `checked`, `onCheckedChange`                            | Checked, indeterminate, disabled                                 | Installed | 2     |
| `RadioGroup`  | Single choice             | `value`, `onValueChange`                                | Selected, disabled                                               | Installed | 2     |
| `Switch`      | Toggle                    | `checked`, `onCheckedChange`                            | On, off, disabled                                                | Installed | 2     |
| `Label`       | Form label                | `htmlFor`                                               | Default, required, disabled                                      | Installed | 2     |
| `Card`        | Information container     | `className`, `children`                                 | Default, flat, elevated, interactive                             | Installed | 2     |
| `Badge`       | Status/category           | `variant`                                               | Default, secondary, success, warning, destructive, info, outline | Installed | 2     |
| `Tabs`        | Context switch            | `value`, `onValueChange`                                | Active, inactive, disabled                                       | Installed | 2     |
| `Table`       | Table primitive           | `className`                                             | Default                                                          | Installed | 2     |
| `Skeleton`    | Loading placeholder       | `className`                                             | Animated, static                                                 | Installed | 2     |
| `Separator`   | Visual divider            | `orientation`                                           | Horizontal, vertical                                             | Installed | 2     |
| `Avatar`      | User/entity image         | `src`, `alt`, `fallback`                                | Image, fallback                                                  | Installed | 2     |
| `ScrollArea`  | Styled scroll container   | `className`                                             | Default                                                          | Installed | 2     |
| `Breadcrumbs` | Hierarchy navigation      | `items`                                                 | Default, truncated                                               | Installed | 3     |
| `Command`     | Command palette primitive | `shouldFilter`, `onValueChange`                         | Default, empty, loading                                          | Installed | 3     |
| `Pagination`  | Page navigation           | `page`, `totalPages`, `onPageChange`                    | Default, disabled                                                | Planned   | 9     |
| `Toaster`     | Toast host                | `position`, `closeButton`                               | Success, error, warning, info, loading                           | Installed | 3     |

Catatan:

- `Input`, `Select`, `Dialog`, dan primitive lain dihasilkan melalui shadcn CLI versi proyek.
- Komponen harus memakai `data-slot` jika mengikuti pola shadcn.
- Jangan membuat primitive baru jika shadcn sudah menyediakan.

---

## 4. Layout Components

| Component        | Responsibility                       | Key props                          | Status    | Phase |
| ---------------- | ------------------------------------ | ---------------------------------- | --------- | ----- |
| `AppShell`       | Dashboard shell: sidebar + main area | `children`                         | Installed | 3     |
| `AppSidebar`     | Sidebar navigation + layout menu     | `activeId`, `groups`, `variant`    | Installed | 3     |
| `AppHeader`      | Topbar                               | `breadcrumbs`, `variant`           | Installed | 3     |
| `MobileNav`      | Mobile drawer navigation             | `activeId`, `groups`               | Installed | 3     |
| `PageHeader`     | Title, description, actions          | `title`, `description`, `actions`  | Installed | 3     |
| `SettingsLayout` | Settings navigation + content        | `children`                         | Installed | 7     |
| `AuthLayout`     | Split-screen auth page shell         | `title`, `description`, `children` | Installed | 5     |

Rules:

- Layout memakai semantic HTML (`header`, `nav`, `main`, `aside`).
- Sidebar mobile memakai focus trap dan Escape.
- Header tidak memuat business logic.
- Page header konsisten di seluruh halaman.
- Layout tidak mengakses repository.

---

## 5. Navigation Components

| Component           | Responsibility            | Key props                           | Status    | Phase |
| ------------------- | ------------------------- | ----------------------------------- | --------- | ----- |
| `CommandPalette`    | Global command/search     | none; Zustand store                 | Installed | 3     |
| `GlobalSearch`      | Search trigger            | none; opens command palette         | Installed | 3     |
| `NotificationMenu`  | Notification dropdown     | none; current user inbox            | Installed | 7     |
| `UserMenu`          | Demo profile menu         | none; session user + avatar         | Installed | 7     |
| `SidebarNav`        | Grouped navigation        | `activeId`, `variant`, `onNavigate` | Installed | 3     |
| `SidebarLayoutMenu` | Sidebar variant picker    | `variant`                           | Installed | 3     |
| `Breadcrumbs`       | Route hierarchy           | `items`                             | Installed | 3     |
| `NavIcon`           | Controlled Lucide mapping | `name`, `className`                 | Installed | 3     |

Accessibility:

- Command palette: keyboard navigation, Escape, focus return.
- Notification menu: accessible name dan unread announcement.
- User menu: keyboard support dan focus management.
- Nav item active state memakai `aria-current="page"`.
- Mobile drawer: focus trap.

---

## 6. Data Display Components

| Component                | Responsibility                   | Key props                                                                                          | Status    | Phase |
| ------------------------ | -------------------------------- | -------------------------------------------------------------------------------------------------- | --------- | ----- |
| `DataTable`              | Server/client table primitive    | `mode`, `columns`, `data`, `pagination`, `sorting`, `rowSelection`, `mobileRow`, `enableMultiSort` | Installed | 9     |
| `DataTableToolbar`       | Search/filter slot milik halaman | `toolbar`                                                                                          | Installed | 7     |
| `DataTablePagination`    | Pagination control               | `pageIndex`, `pageSize`, `rowCount`, `pageCount`                                                   | Installed | 7     |
| `DataTableColumnHeader`  | Sortable column header           | `title`, `canSort`, `isSorted`, `sortIndex`, `sortCount`, `onSort`                                 | Installed | 9     |
| `DataTableBulkBar`       | Selected row actions             | `count`, `children`                                                                                | Installed | 7     |
| `DataTableFacetedFilter` | Multi-select facet filter        | `label`, `options`, `selected`, `onChange`                                                         | Installed | 9     |
| `DataTableActiveFilters` | Removable filter chips           | `chips`, `onClearAll`                                                                              | Installed | 9     |
| `DataTableColumnMenu`    | Layout menu                      | `columns`, `layout`, `onClearSorting`                                                              | Installed | 9     |
| `DataTableExportButton`  | CSV export action                | `filename`, `columns`, `visibleColumnIds`, `loadRows`                                              | Installed | 9     |
| `UserImportDialog`       | CSV user import                  | `open`, `onOpenChange`, `onImported`                                                               | Installed | 9     |
| `MetricCard`             | KPI metric                       | `label`, `value`, `change`, `trend`                                                                | Installed | 6     |
| `ChartCard`              | Chart container                  | `title`, `description`, `summary`, `children`                                                      | Installed | 6     |
| `ActivityFeed`           | Activity list                    | `items`                                                                                            | Installed | 6     |
| `RecordList`             | Preset-aware record list         | `columns`, `rows`, `caption`                                                                       | Installed | 6     |
| `ProgressList`           | Progress list                    | `items`                                                                                            | Installed | 6     |
| `WidgetEmptyState`       | Empty state inside widget        | `title`, `description`, `icon`                                                                     | Installed | 6     |
| `EmptyState`             | Empty condition                  | `title`, `description`, `action`                                                                   | Installed | 3     |
| `ErrorState`             | Error condition                  | `title`, `description`, `retry`, `headingLevel`                                                    | Installed | 3     |
| `LoadingState`           | Loading state                    | `variant`, `rows`                                                                                  | Installed | 3     |

DataTable requirements:

Phase 7 baseline:

- Server-side manual pagination, sorting, filtering.
- Row selection dan bulk action.
- Loading, empty, no-result, error state.
- Mobile card list melalui `mobileRow`.
- Typed columns dengan TanStack Table v9.

Phase 9 installed:

- Server mode (`manualPagination`, `manualSorting`) dan client mode (`createPaginatedRowModel`, `createSortedRowModel`).
- Multi-column sorting dengan Shift+click dan prioritas sort.
- Column visibility, ordering melalui menu, dan resizing desktop.
- Layout persistence per tabel di `uad-table-layout-v1:<tableId>`.
- Faceted multi-select filter dan chip filter individual.
- CSV export seluruh filtered rows dengan visible columns.
- CSV import users dengan preview, validasi, dan partial success.
- State ownership: server sort/page di module hook; client filter di module hook; client sort di Reports hook; page di DataTable.
- Batas: resize tidak tersedia untuk keyboard/touch; mobile memakai `mobileRow`.
- Confirmable bulk action dipertahankan dari Phase 7.

---

## 7. Form Components

| Component           | Responsibility       | Key props                          | Status                                 | Phase |
| ------------------- | -------------------- | ---------------------------------- | -------------------------------------- | ----- |
| `Form`              | Form provider        | `form`                             | Installed                              | 7     |
| `FormField`         | Field context        | `control`, `name`                  | Installed                              | 7     |
| `FormItem`          | Field layout         | `children`                         | Installed                              | 7     |
| `FormLabel`         | Accessible label     | `children`                         | Installed                              | 7     |
| `FormControl`       | Input wrapper        | `children`                         | Installed                              | 7     |
| `FormDescription`   | Helper text          | `children`                         | Installed                              | 7     |
| `FormMessage`       | Error/helper message | `children`                         | Installed                              | 7     |
| `FormSelectTrigger` | Select field trigger | `children`                         | Installed                              | 7     |
| `DatePicker`        | Date selection       | `value`, `onChange`                | Planned                                | 9     |
| `Combobox`          | Searchable select    | `value`, `onChange`, `options`     | Planned                                | 9     |
| `PasswordInput`     | Password field       | `value`, `onChange`, `showToggle`  | Deferred; auth memakai `PasswordField` | 5     |
| `SearchInput`       | Search field         | `value`, `onChange`, `placeholder` | Planned                                | 3     |

Rules:

- Setiap field punya label.
- Error tidak hanya warna.
- Required indicator konsisten.
- Disabled state saat submit.
- Focus visible.
- `aria-invalid` dan `aria-describedby` dipakai untuk error.

---

## 8. Overlay Components

| Component       | Responsibility           | Key props                           | Status    | Phase |
| --------------- | ------------------------ | ----------------------------------- | --------- | ----- |
| `Dialog`        | Modal                    | `open`, `onOpenChange`, `title`     | Installed | 2     |
| `AlertDialog`   | Confirmation             | `open`, `onOpenChange`, `onConfirm` | Installed | 2     |
| `Sheet`         | Drawer/panel             | `open`, `onOpenChange`, `side`      | Installed | 2     |
| `DropdownMenu`  | Menu                     | `items`, `onSelect`                 | Installed | 2     |
| `Popover`       | Floating content         | `open`, `onOpenChange`              | Installed | 2     |
| `Tooltip`       | Short hint               | `content`, `children`               | Installed | 2     |
| `ConfirmDialog` | Destructive confirmation | `title`, `description`, `onConfirm` | Planned   | 3     |

Accessibility:

- Focus trap.
- Escape.
- Backdrop.
- Accessible title/description.
- Return focus ke trigger.
- Jangan menutup dialog penting karena klik backdrop tanpa konfirmasi.
- `SheetContent` memakai padding 20-24px; header/footer tidak menambah padding ganda.

---

## 9. Feedback Components

| Component        | Responsibility         | Key props                                | Status    | Phase |
| ---------------- | ---------------------- | ---------------------------------------- | --------- | ----- |
| `StatusBadge`    | Status mapping         | `status`                                 | Planned   | 2     |
| `Alert`          | Persistent information | `variant`, `title`, `children`           | Planned   | 2     |
| `Spinner`        | Inline loading         | `size`                                   | Planned   | 2     |
| `Progress`       | Progress indicator     | `value`, `max`                           | Planned   | 2     |
| `PermissionGate` | Permission-aware UI    | `permission`, `children`, `fallback`     | Planned   | 5     |
| `Toast`          | Feedback API           | `message`, `variant`                     | Installed | 3     |
| `EmptyState`     | Empty condition        | `icon`, `title`, `description`, `action` | Installed | 3     |
| `ErrorState`     | Error condition        | `title`, `description`, `onRetry`        | Installed | 3     |
| `LoadingState`   | Loading skeleton       | `label`, `rows`                          | Installed | 3     |

Rules:

- Toast bukan satu-satunya sumber informasi penting.
- Alert untuk informasi yang harus tetap terlihat.
- PermissionGate hanya mengatur tampilan, bukan security.
- StatusBadge memakai teks + warna/icon, bukan warna saja.

---

## 10. Theme Components

| Component                | Responsibility                        | Key props                    | Status    | Phase |
| ------------------------ | ------------------------------------- | ---------------------------- | --------- | ----- |
| `ThemeProvider`          | Theme mode + appearance provider      | next-themes props            | Installed | —     |
| `ThemeSwitcher`          | Dropdown, segmented, icon mode switch | `variant`, `className`       | Installed | 3     |
| `ThemeCustomizer`        | Appearance editor                     | `className`                  | Installed | 2     |
| `PresetSelector`         | Preset picker                         | `value`, `onChange`          | Installed | 2     |
| `AccentColorPicker`      | Accent color custom HEX               | `value`, `onChange`, `error` | Installed | 2     |
| `DensitySelector`        | Density option                        | `value`, `onChange`          | Installed | 2     |
| `RadiusSelector`         | Radius option                         | `value`, `onChange`          | Installed | 2     |
| `AppearanceSettings`     | Settings appearance page              | none                         | Installed | 7     |
| `SidebarVariantSelector` | Sidebar option                        | `value`, `onChange`          | Installed | 3     |
| `ChartPaletteSelector`   | Chart palette                         | `value`, `onChange`          | Planned   | 9     |

Rules:

- Theme components memakai `ThemeConfig` dari ARCHITECTURE.
- Jangan menduplikasi theme state di banyak komponen.
- Preview tidak mengubah konfigurasi permanen sebelum apply.

### 10.1. Appearance API

`useAppearance()` menyediakan:

| Field              | Fungsi                             |
| ------------------ | ---------------------------------- |
| `config`           | Appearance aktif                   |
| `draft`            | Draft customizer                   |
| `isDirty`          | Ada draft yang belum di-apply      |
| `setDraft`         | Ubah draft dan preview DOM         |
| `updateAppearance` | Simpan patch langsung, clear draft |
| `apply`            | Simpan draft                       |
| `cancel`           | Buang draft                        |
| `reset`            | Kembali ke default                 |

`updateAppearance` dipakai `SidebarLayoutMenu` dan shortcut `Ctrl/Cmd + B`.

- Reset tersedia.
- Validasi contrast.

---

## 11. Feature Components

Komponen domain berada di `features/<domain>/components/`. Tidak diekspor sebagai shared component.

| Feature         | Components                                                                                                                                                                                                                                                                                                                                                                                        | Status    | Phase |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----- |
| `auth`          | `AuthLayout`, `AuthField`, `PasswordField`, `DemoAccountList`, `AuthStatePanel`, `AuthFormError`, `LoginForm`, `RegisterForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `VerifyEmailForm`, `TwoFactorForm`, `SessionExpiredView`, `UnauthorizedView`, `AccessDeniedView`                                                                                                                        | Installed | 5     |
| `dashboard`     | `DashboardOverview`, `DashboardHeader`, `DashboardWidgetGrid`, `DashboardWidget`, `PresetSelector`, `DateRangeControl`, `DashboardSkeleton`, `DashboardStatePanel`, `MetricOverviewWidget`, `LineTrendWidget`, `AreaTrendWidget`, `BarComparisonWidget`, `DonutDistributionWidget`, `ActivityFeedWidget`, `RecentRecordsWidget`, `ProgressListWidget`, `QuickActionsWidget`, `DeadlineListWidget` | Installed | 6     |
| `users`         | `UserManagement`, `UserTable`, `UserToolbar`, `UserBulkActions`, `UserForm`, `UserDetail`, `UserStatusBadge`, `UserStatusActions`, `UserDeleteDialog`, `UserRowActions`, `UserAvatar`                                                                                                                                                                                                             | Installed | 7     |
| `roles`         | `RoleManagement`, `RoleTable`, `RoleToolbar`, `RoleForm`, `RoleDetail`, `PermissionMatrix`, `RolePermissionBadge`, `RoleDeleteDialog`, `RoleRowActions`                                                                                                                                                                                                                                           | Installed | 7     |
| `profile`       | `ProfileSettings`, `ProfileForm`, `ProfileAvatar`, `ActiveSessions`, `ConnectedAccounts`, `TwoFactorStatus`, `ChangePasswordForm`, `AccountInformation`                                                                                                                                                                                                                                           | Installed | 7     |
| `settings`      | `SettingsLayout`, `SettingsNav`, `GeneralSettingsForm`, `AppearanceSettings`, `SecuritySettingsForm`, `WorkspaceNotificationSettingsForm`                                                                                                                                                                                                                                                         | Installed | 7     |
| `notifications` | `NotificationCenter`, `NotificationToolbar`, `NotificationPreferences`, `NotificationRowActions`                                                                                                                                                                                                                                                                                                  | Installed | 7     |
| `analytics`     | `AnalyticsOverview`, `AnalyticsHeader`, `AnalyticsKpiGrid`, `AnalyticsTrendCard`, `AnalyticsComparisonCard`, `AnalyticsDistributionCard`, `AnalyticsBreakdownTable`, `AnalyticsSkeleton`, `AnalyticsStatePanel`                                                                                                                                                                                   | Installed | 8     |
| `reports`       | `ReportManagement`, `ReportTable`, `ReportToolbar`, `ReportDetail`, `ReportSummary`, `ReportExportActions`                                                                                                                                                                                                                                                                                        | Installed | 8     |
| `files`         | `FileManager`, `FileToolbar`, `FileFolderTree`, `FileBreadcrumbs`, `FileGrid`, `FileList`, `FileUploadDialog`, `FileDetailSheet`, `FileDeleteDialog`, `FilePreview`, `FileIcon`                                                                                                                                                                                                                   | Installed | 8     |
| `billing`       | `BillingPage`, `BillingTabs`, `BillingOverview`, `CurrentPlanCard`, `UsageMeters`, `PlanGrid`, `InvoiceList`, `PaymentMethods`                                                                                                                                                                                                                                                                    | Installed | 8     |
| `audit-logs`    | `AuditLogManagement`, `AuditLogToolbar`, `AuditLogTable`, `AuditLogDetailSheet`, `AuditActionBadge`                                                                                                                                                                                                                                                                                               | Installed | 8     |
| `support`       | `SupportCenter`, `SupportToolbar`, `SupportTicketTable`, `SupportTicketForm`, `SupportCreatePage`, `SupportTicketDetailPage`, `TicketMessageList`, `TicketReplyForm`, `TicketStatusControl`, `SupportFaq`, `SupportFeedbackDialog`                                                                                                                                                                | Installed | 8     |

Auth runtime components:

| Component           | Responsibility                             | Status    | Phase |
| ------------------- | ------------------------------------------ | --------- | ----- |
| `AuthProvider`      | Session state dan auth actions             | Installed | 5     |
| `AuthGuard`         | Proteksi route dashboard                   | Installed | 5     |
| `ModuleAccessGuard` | Cek module enabled dan permission          | Installed | 5     |
| `AuthPageGuard`     | Redirect user authenticated dari form auth | Installed | 5     |
| `PermissionGate`    | Render children berdasarkan permission     | Installed | 5     |
| `AuthLoader`        | Blocking session loader                    | Installed | 5     |
| `UserMenu`          | Session user, switch account, sign out     | Installed | 3, 5  |

Feature component rules:

- Boleh memakai shared component.
- Tidak boleh diimpor oleh feature lain melalui path internal.
- Business logic berada di hooks/service.
- Data berasal dari repository/service, bukan mock import langsung.
- Export public melalui `features/<domain>/index.ts`.

---

## 12. Component Conventions

### 12.1. Props

- Typed props.
- Extend primitive props jika relevan.
- `className` diterima untuk layout customization.
- Jangan menambahkan prop boolean yang bisa diganti variant.
- Jangan menyembunyikan perilaku penting di default.

### 12.2. Variants

- Gunakan `cva` untuk variasi visual.
- Variant harus punya nama semantik.
- Jangan membuat komponen baru untuk variasi kecil.
- Default variant harus aman dan paling umum.

### 12.3. States

Setiap komponen interaktif mendukung state yang relevan:

- Default.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.
- Selected.
- Error.

### 12.4. Composition

- Gunakan komposisi, bukan konfigurasi boolean berlebihan.
- Ikuti API Base UI yang dihasilkan shadcn.
- Jangan mengasumsikan `asChild` Radix.
- Jangan memodifikasi internal komponen shadcn tanpa alasan.
- Jika komponen perlu variasi besar, buat wrapper domain, bukan fork.

### 12.5. File Naming

- File: kebab-case (`user-table.tsx`).
- Export: PascalCase (`UserTable`).
- Hook: `use-*.ts` atau `use*.ts` konsisten per folder.
- Test: `*.test.tsx` atau `*.spec.tsx` konsisten.

### 12.6. Client Boundary

- Komponen interaktif memakai `"use client"`.
- Komponen presentational statis tetap Server Component.
- Jangan menambahkan `"use client"` ke seluruh tree.
- Provider ditempatkan sedekat mungkin dengan consumer.

---

## 13. Accessibility Checklist

- [ ] Semantic HTML.
- [ ] Accessible name.
- [ ] Keyboard operable.
- [ ] Focus visible.
- [ ] Focus trap untuk dialog/drawer.
- [ ] Escape untuk overlay.
- [ ] `aria-current` untuk navigation aktif.
- [ ] `aria-invalid` dan `aria-describedby` untuk form error.
- [ ] Live region untuk feedback dinamis.
- [ ] Touch target minimum.
- [ ] Contrast.
- [ ] Reduced motion.
- [ ] Tidak mengandalkan warna saja.
- [ ] Icon-only button punya label.
- [ ] Loading state diumumkan jika perlu.

---

## 14. Component Acceptance

Komponen dianggap selesai jika:

- [ ] Status diperbarui di dokumen ini.
- [ ] Props dan variant terdokumentasi.
- [ ] State relevan tersedia.
- [ ] Keyboard support.
- [ ] Accessibility checklist terpenuhi.
- [ ] Responsive.
- [ ] Theme-compatible.
- [ ] Memakai semantic token.
- [ ] Tidak ada `any`.
- [ ] Test perilaku tersedia sesuai kebutuhan.
- [ ] Tidak menduplikasi komponen yang sudah ada.
- [ ] Tidak mengakses repository langsung.
