# IMPLEMENTATION_PLAN.md

**Universal Admin Dashboard — Implementation Plan**

| Metadata            | Detail                                                                                                                                                   |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Implementation Plan                                                                                                                                      |
| Produk              | Universal Admin Dashboard                                                                                                                                |
| Versi dokumen       | 1.0.0                                                                                                                                                    |
| Versi produk        | 0.0.1                                                                                                                                                    |
| Status              | Living Document                                                                                                                                          |
| Bahasa              | Indonesia                                                                                                                                                |
| Terakhir diperbarui | 2026-12-11                                                                                                                                               |
| Dokumen terkait     | [PRD.md](./PRD.md), [DESIGN.md](./DESIGN.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [DEVELOPMENT.md](./DEVELOPMENT.md), [COMPONENTS.md](./COMPONENTS.md) |

Dokumen ini adalah satu-satunya sumber untuk phase, task, dependency, prioritas, status, dan acceptance implementasi.

Jangan menyalin daftar phase ke dokumen lain. Dokumen lain merujuk ke sini.

## Status Legend

| Status        | Arti                          |
| ------------- | ----------------------------- |
| `Done`        | Selesai dan diverifikasi      |
| `In Progress` | Sedang dikerjakan             |
| `Planned`     | Belum dimulai                 |
| `Blocked`     | Menunggu dependency/keputusan |
| `Partial`     | Sebagian tersedia             |

---

## 1. Current Snapshot

### 1.1. Repository

| Item                      | Status                                    |
| ------------------------- | ----------------------------------------- |
| Next.js 16.4.6            | Installed                                 |
| React 19.3.1              | Installed                                 |
| TypeScript strict         | Installed                                 |
| Tailwind CSS 4            | Installed                                 |
| shadcn 4 + Base UI        | Installed                                 |
| Bun + `bun.lock`          | Installed                                 |
| Root-level structure      | Installed                                 |
| Button component          | Installed                                 |
| ThemeProvider             | Installed                                 |
| Design system preview `/` | Moved to `/design-system`                 |
| App shell                 | Installed                                 |
| Shell routes              | Installed — dashboard + placeholders      |
| Feature modules           | All dashboard and module routes installed |
| Data layer                | Installed - mock foundation               |
| Mock data                 | Installed - 4 core domains                |
| Mock auth                 | Installed - 5 demo accounts               |
| Tests                     | Installed - 294 unit/integration          |
| `.env.example`            | Installed                                 |
| `packageManager` field    | Installed                                 |
| README                    | Installed — rewritten                     |

### 1.2. Documentation

| Dokumen                  | Status           |
| ------------------------ | ---------------- |
| `PRD.md`                 | Done — aligned   |
| `DESIGN.md`              | Done — aligned   |
| `ARCHITECTURE.md`        | Done — aligned   |
| `DEVELOPMENT.md`         | Done — aligned   |
| `COMPONENTS.md`          | Done — created   |
| `IMPLEMENTATION_PLAN.md` | Done — created   |
| `README.md`              | Done — rewritten |

### 1.3. Dependency Status

Installed:

- `next`, `react`, `react-dom`.
- `typescript`.
- `tailwindcss`, `@tailwindcss/postcss`.
- `shadcn`, `@base-ui/react`.
- `class-variance-authority`, `cn`.
- `lucide-react`, `next-themes`, `tw-animate-css`.
- `zustand`, `sonner`, `cmdk`.
- `zod`, `server-only`.
- `recharts`, `react-is`.
- `react-hook-form`, `@hookform/resolvers`.
- `@tanstack/react-table`.
- `eslint`, `eslint-config-next`, `prettier`, `prettier-plugin-tailwindcss`.
- `vitest`.

Planned:

- `motion`.
- `@testing-library/*`, `jsdom`, `@playwright/test`.

Optional future:

- `msw`, `@tanstack/react-query`, `@tanstack/react-virtual`.

Detail ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §3.

### 1.4. Quality Gate Status

| Check            | Status    |
| ---------------- | --------- |
| ESLint           | Available |
| TypeScript check | Available |
| Production build | Available |
| Prettier format  | Available |
| Prettier check   | Available |
| Unit test        | Available |
| Component test   | Planned   |
| Integration test | Available |
| E2E              | Planned   |

---

## 2. Canonical Phases

Urutan phase tidak boleh dilewati tanpa alasan yang dicatat.

### Phase 1 — Foundation

**Status:** Done

**Goal:** Fondasi project, tooling, struktur, dan dokumentasi.

Tasks:

- [x] Next.js 16 + React 19.
- [x] TypeScript strict.
- [x] Tailwind CSS 4.
- [x] shadcn 4 + Base UI.
- [x] ESLint + Prettier.
- [x] Bun + `bun.lock`.
- [x] Root-level structure dasar.
- [x] Dokumentasi target.
- [x] Tambah `.env.example`.
- [x] Tambah exception `!.env.example` di `.gitignore`.
- [x] Rewrite README.
- [x] Tambah `packageManager` ke `package.json`.
- [x] Buat folder target yang benar-benar dibutuhkan.
- [x] Verifikasi `bun run lint`, `bun run typecheck`, `bun run build`.
- [x] Verifikasi `bun install` dari clean checkout.

**Deliverable:** Project foundation siap.

**Dependency:** Tidak ada.

**Acceptance:**

- [x] Install bersih dengan Bun.
- [x] Lint tanpa error.
- [x] Typecheck tanpa error.
- [x] Build berhasil.
- [x] Dokumentasi konsisten.

---

### Phase 2 — Design System

**Status:** Done

**Goal:** Token, theme, primitive UI, dan theme customization foundation.

**Spec:** [phase-2-design-system.md](./specifications/phase-2-design-system.md)

Tasks:

- [x] `globals.css` dengan token shadcn.
- [x] Light/dark token.
- [x] `ThemeProvider` next-themes.
- [x] Button primitive.
- [x] Pindahkan `ThemeProvider` ke `components/theme/`.
- [x] Standarkan `cn` ke `@/lib/utils`.
- [x] Tambah token `--success`, `--warning`, `--info`.
- [x] Tambah primitive: Input, Textarea, Select, Checkbox, RadioGroup, Switch, Label.
- [x] Tambah Card, Badge, Tabs, Table, Skeleton, Separator, Avatar, ScrollArea.
- [x] Tambah Dialog, AlertDialog, Sheet, DropdownMenu, Popover, Tooltip.
- [x] Tambah ThemeSwitcher.
- [x] Tambah ThemeCustomizer dan selector appearance.
- [x] Validasi contrast accent.
- [x] Dokumentasikan variant dan state di COMPONENTS.

**Deliverable:** Design system dasar berjalan.

**Dependency:** Phase 1.

**Acceptance:**

- [x] Light/dark/system konsisten.
- [x] Token semantik dipakai.
- [x] Primitive punya state dan accessibility.
- [x] Theme preference bertahan.
- [x] Tidak ada hydration mismatch.
- [x] COMPONENTS diperbarui.

---

### Phase 3 — Application Shell

**Status:** Implemented — Verified

**Goal:** Shell dashboard, navigasi, topbar, dan layout responsive.

**Spec:** [phase-3-application-shell.md](./specifications/phase-3-application-shell.md)

Tasks:

- [x] `AppShell`.
- [x] `AppSidebar` expanded/collapsed/icon-only/floating.
- [x] `AppHeader` advanced.
- [x] `Breadcrumbs`.
- [x] `PageHeader`.
- [x] `MobileNav` drawer.
- [x] `UserMenu`.
- [x] `NotificationMenu` shell.
- [x] `CommandPalette` shell.
- [x] `GlobalSearch` shell.
- [x] Install Sonner dan tambah `Toaster`.
- [x] `EmptyState`, `ErrorState`, `LoadingState`.
- [x] Sidebar state Zustand untuk drawer mobile.
- [x] Command palette state Zustand.
- [x] Overlay state tidak diperlukan; menu topbar memakai state internal.
- [x] Responsive QA 320/375/768/1024/1280/1440/1920.
- [x] Ganti design system preview `/` setelah dashboard route tersedia.
- [x] Navigation registry minimal dan helper active route/breadcrumb.
- [x] 11 top-level placeholder route.
- [x] `updateAppearance` untuk perubahan sidebar dari shell.

**Deliverable:** Application shell siap, publik, dan 11 module placeholder.

**Dependency:** Phase 2.

**Acceptance:**

- [x] Sidebar desktop dan mobile berfungsi.
- [x] Keyboard navigation.
- [x] Focus management drawer.
- [x] Active route jelas.
- [x] Tidak ada overflow tidak terkendali.
- [x] Theme-compatible.
- [x] 4 sidebar mode berfungsi dan tersimpan.
- [x] Command palette dan search trigger berfungsi.
- [x] Empty/error/loading state tersedia.
- [x] Placeholder pages jujur.
- [x] `/design-system` tetap dapat diakses.
- [x] Quality gate lulus.

---

### Phase 4 — Core Infrastructure

**Status:** Implemented — Verified

**Goal:** Data architecture, validation, mock store, dan composition root.

**Spec:** [phase-4-core-infrastructure.md](./specifications/phase-4-core-infrastructure.md)

Tasks:

- [x] Domain types shared.
- [x] `PaginatedResult`, `PaginationParams`, `SortParams`.
- [x] `AppError`.
- [x] Repository contracts per feature.
- [x] Service layer pattern.
- [x] Mock store deterministic.
- [x] Dataset mock per domain.
- [x] Fixture.
- [x] Reset mock data.
- [x] Persistence adapter opsional.
- [x] Composition root `container.ts`.
- [x] `lib/config/env.ts`.
- [x] Zod installed dan schema pattern.
- [x] Error mapping.
- [x] Integration test pattern.

**Deliverable:** Fondasi data siap untuk 4 domain inti.

**Dependency:** Phase 1.

**Acceptance:**

- [x] UI tidak mengakses mock dataset langsung.
- [x] Repository contract jelas.
- [x] Mock repository mengimplementasikan contract.
- [x] Service menangani workflow.
- [x] Reset berfungsi.
- [x] Data deterministic.
- [x] Error konsisten.

---

### Phase 5 — Mock Auth & Configuration

**Status:** Implemented — Verified

**Goal:** Mock authentication, permission, registry, dan preset configuration.

**Spec:** [phase-5-mock-auth-configuration.md](./specifications/phase-5-mock-auth-configuration.md)

Tasks:

- [x] `features/auth` types, schema, repository, service.
- [x] 9 halaman auth.
- [x] 5 demo account.
- [x] Mock session.
- [x] Login/logout.
- [x] Route guard client-side.
- [x] Permission helper `can`, `hasRole`, `hasAnyRole`, `hasAllPermissions`.
- [x] Permission-aware navigation.
- [x] `ModuleConfig` registry.
- [x] `NavigationItem` registry.
- [x] `DashboardPreset` registry.
- [x] `WidgetDefinition` registry.
- [x] `AppConfig`.
- [x] `ThemeConfig`.
- [x] Disabled module filtering.
- [x] Permission filtering.

**Deliverable:** Auth demo dan konfigurasi aplikasi siap.

**Dependency:** Phase 3, Phase 4.

**Verification:** 136 unit/integration test, format, lint, typecheck, production build, browser QA 5 akun, 9 auth route, session expiry/invalid, safe next, navigation filtering, access denied, 320/1440, light/dark, no console error.

**Acceptance:**

- [x] Login/logout berfungsi.
- [x] 5 role dapat dipreview.
- [x] Navigation mengikuti permission.
- [x] Action UI mengikuti permission.
- [x] Mock auth tidak diklaim production security.
- [x] Registry typed dan tervalidasi.
- [x] Disabled module tidak muncul.

---

### Phase 6 — Dashboard System

**Status:** Implemented — Verified

**Goal:** Widget, chart, preset, dan date range.

**Spec:** [phase-6-dashboard-system.md](./specifications/phase-6-dashboard-system.md)

Tasks:

- [x] Dashboard overview.
- [x] Widget grid.
- [x] KPI card.
- [x] Chart card.
- [x] Line/area/bar/donut chart.
- [x] Activity feed.
- [x] Recent transactions.
- [x] Progress widget.
- [x] Quick action widget.
- [x] Date range filter.
- [x] Comparison period.
- [x] 6 preset configuration.
- [x] Preset preview.
- [x] Mock analytics data.
- [x] Loading/empty/error state.

**Deliverable:** Dashboard configurable.

**Dependency:** Phase 4, Phase 5.

**Verification:** 165 unit/integration test, format, lint, typecheck, production build, browser QA 6 preset, 4 range, 5 akun, light/dark, empty/error, responsive 320-1440, no console error.

**Acceptance:**

- [x] Preset aktif dari konfigurasi.
- [x] Widget memakai mock data.
- [x] Chart responsive.
- [x] Date filter berfungsi.
- [x] Empty/error state tersedia.
- [x] Tidak ada route per preset.

---

### Phase 7 — Core Modules

**Status:** Done

**Goal:** Modul administrasi inti.

**Spec:** [phase-7-core-modules.md](./specifications/phase-7-core-modules.md)

Tasks:

- [x] `features/users`.
- [x] User table, form, detail, status.
- [x] Search, filter, bulk action.
- [x] `features/roles`.
- [x] Role table, form, permission matrix.
- [x] User-role assignment.
- [x] `features/profile`.
- [x] Profile form, avatar, active sessions, connected accounts, change password.
- [x] `features/settings`.
- [x] General, appearance, security, notifications settings.
- [x] `features/notifications`.
- [x] Notification list, read/unread, preferences.
- [x] Routes core modules.
- [x] Registry integration.
- [x] Loading/empty/error state.
- [x] Permission-aware action.

**Deliverable:** Modul inti tersedia.

**Dependency:** Phase 5, Phase 6.

**Acceptance:**

- [x] CRUD users dengan mock repository.
- [x] Role dan permission matrix berfungsi.
- [x] Settings tersimpan sesuai batasan mock.
- [x] Notifikasi read/unread.
- [x] Permission UI konsisten.
- [x] Semua route terhubung.

**Verification:** 221 unit/integration test, format, lint, typecheck, production build, browser QA 5 akun, CRUD users/roles, bulk status, profile session sync, settings persistence, notification read/all/delete, permission read-only, 320-1440, light/dark, no console error.

---

### Phase 8 — Advanced Modules

**Status:** Done

**Goal:** Modul administrasi lanjutan.

**Spec:** [phase-8-advanced-modules.md](./specifications/phase-8-advanced-modules.md)

Tasks:

- [x] `features/analytics`.
- [x] `features/reports`.
- [x] Report list/detail/export UI.
- [x] `features/files`.
- [x] File grid/list/upload/preview/detail.
- [x] `features/billing`.
- [x] Billing tabs: overview, plans, invoices, payment methods.
- [x] `features/audit-logs`.
- [x] `features/support`.
- [x] Registry integration.
- [x] Loading/empty/error state.

**Deliverable:** Modul lanjutan tersedia.

**Dependency:** Phase 7.

**Acceptance:**

- [x] Semua route modul berfungsi.
- [x] Mock data konsisten.
- [x] Export CSV UI berfungsi.
- [x] File upload/preview simulasi.
- [x] Billing tanpa payment nyata.
- [x] Audit log filter.
- [x] Support ticket detail.

**Verification:** 262 unit/integration test, format, lint, typecheck, production build, browser QA 5 akun, analytics preset/range, reports CSV, files upload/preview/delete, billing tabs/dialogs, audit filters/IP/detail, support create/reply/status/feedback, responsive 320-1440, light/dark, no console error.

---

### Phase 9 — Data Experience

**Status:** Implemented — Verified

**Goal:** Advanced table, filter, form, dan data interaction reusable.

**Spec:** [phase-9-data-experience.md](./specifications/phase-9-data-experience.md)

Tasks:

- [x] Install TanStack Table.
- [x] `DataTable` reusable.
- [x] Client-side mode.
- [x] Server-side mode.
- [x] Sorting multi-column.
- [x] Column visibility/resizing/reordering.
- [x] Row selection.
- [x] Bulk action bar.
- [x] Faceted filter.
- [x] Pagination.
- [x] CSV export.
- [x] Mobile strategy.
- [x] Form primitives RHF + Zod.
- [x] Import UI.
- [x] Table state documentation.

**Deliverable:** Data experience reusable.

**Dependency:** Phase 4, Phase 7.

**Acceptance:**

- [x] Table dipakai minimal 3 modul.
- [x] Client/server mode berfungsi.
- [x] Bulk action dan confirmation.
- [x] CSV export.
- [x] Mobile tidak overflow.
- [x] Loading, empty, error, dan no-result state.

**Verification:** 294 unit/integration test, format, lint, typecheck, production build, browser QA 5 akun demo, users facet/multi-sort/column layout/export/import, reports client mode/export, support facet/export, audit facet, empty/error, responsive 320-1440, light/dark, no console error.

- [ ] Loading/empty/error/no-result.

---

### Phase 10 — UX Enhancements

**Status:** Planned

**Goal:** Command palette, global search, shortcut, multi-tab, dan micro-interaction.

Tasks:

- [ ] Command palette penuh.
- [ ] Global search mock provider.
- [ ] Keyboard shortcut manager.
- [ ] Shortcut help.
- [ ] Multi-tab navigation opsional.
- [ ] Layout preference.
- [ ] Advanced filter.
- [ ] Micro-interaction.
- [ ] Motion untuk animasi kompleks jika perlu.
- [ ] Reduced motion.

**Deliverable:** UX enhancement selesai.

**Dependency:** Phase 3, Phase 9.

**Acceptance:**

- [ ] `Ctrl/Cmd + K` berfungsi.
- [ ] Search result relevan.
- [ ] Shortcut tidak mengganggu input.
- [ ] Multi-tab dapat dinonaktifkan.
- [ ] Reduced motion dihormati.

---

### Phase 11 — Quality & Release

**Status:** Planned

**Goal:** Test, accessibility, responsive, performance, dan release.

Tasks:

- [ ] Install Vitest, RTL, Playwright.
- [ ] Unit test.
- [ ] Component test.
- [ ] Integration test.
- [ ] E2E.
- [ ] Accessibility audit.
- [ ] Responsive audit.
- [ ] Lighthouse.
- [ ] Bundle analysis.
- [ ] Documentation final.
- [ ] Production build.
- [ ] Deployment.

**Deliverable:** Release candidate.

**Dependency:** Semua phase sebelumnya.

**Acceptance:**

- [ ] Quality gate hijau.
- [ ] E2E alur utama.
- [ ] WCAG 2.2 AA target.
- [ ] Lighthouse target.
- [ ] Tidak ada placeholder halaman utama.
- [ ] Dokumentasi sesuai implementasi.

---

## 3. Module Status Matrix

| Module              | Route                       | Status    | Phase |
| ------------------- | --------------------------- | --------- | ----- |
| Auth                | `/login`, `/register`, dst. | Installed | 5     |
| Dashboard           | `/dashboard`                | Installed | 6     |
| Analytics           | `/analytics`                | Installed | 8     |
| Users               | `/users`                    | Installed | 7     |
| Roles & Permissions | `/roles`                    | Installed | 7     |
| Profile             | `/settings/profile`         | Installed | 7     |
| Settings            | `/settings/*`               | Installed | 7     |
| Notifications       | `/notifications`            | Installed | 7     |
| Reports             | `/reports`                  | Installed | 8     |
| Files               | `/files`                    | Installed | 8     |
| Billing             | `/billing`                  | Installed | 8     |
| Audit Logs          | `/audit-logs`               | Installed | 8     |
| Support             | `/support`                  | Installed | 8     |

---

## 4. Current Gaps

Prioritas tinggi:

- [x] App shell sudah ada.
- [x] Route top-level sudah ada.
- [x] Modul fitur sudah terisi.
- [x] Data layer mock untuk 4 domain inti dan advanced modules sudah ada.
- [x] Mock data deterministic sudah ada.
- [x] Auth mock sudah ada.
- [x] Registry navigasi sudah ada.

Prioritas menengah:

- [x] Chart palette preset.
- [ ] Surface/sidebar/typography selectors.
- [x] Error page dan loading state shell.
- [ ] Not-found page.
- [ ] Health route.

Prioritas rendah:

- [ ] Multi-tab navigation.
- [ ] Split-panel layout.
- [x] Import UI.
- [ ] PDF export interface.
- [ ] i18n framework.

---

## 5. Execution Rules

1. Satu phase aktif pada satu waktu.
2. Jangan mulai phase baru sebelum acceptance phase sebelumnya terpenuhi, kecuali dependency memungkinkan.
3. Setiap task memperbarui status di dokumen ini.
4. Setiap perubahan kontrak memperbarui ARCHITECTURE/COMPONENTS.
5. Setiap perubahan visual memperbarui DESIGN.
6. Setiap perubahan command/tooling memperbarui DEVELOPMENT.
7. Jalankan quality gate sebelum menandai selesai.
8. Jangan mengklaim test berhasil jika belum dijalankan.
9. Jangan menandai `Done` tanpa verifikasi.
10. Catat trade-off jika menyimpang dari dokumen.

---

## 6. Acceptance Mapping

| PRD Section     | Implementasi           | Verifikasi                        |
| --------------- | ---------------------- | --------------------------------- |
| Design          | DESIGN + Phase 2       | Visual review, theme checklist    |
| Components      | COMPONENTS + Phase 2/3 | Component test, a11y              |
| Dashboard       | Phase 6                | Preset, widget, date range        |
| Data Management | Phase 9                | Table, CRUD, export               |
| UX              | Phase 10               | Command palette, search, shortcut |
| Architecture    | Phase 1/4/5            | Repository, registry, typecheck   |
| Quality         | Phase 11               | Test, Lighthouse, responsive      |

---

## 7. Change Log

| Tanggal    | Perubahan                                                                                                                                                                                                                                                                                                                                 |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-12-08 | Dokumen dibuat. Sinkronisasi 6 dokumen + README. Stack disesuaikan ke Bun, Next.js 16, Tailwind 4, shadcn 4/Base UI, root-level. Route dan auth diselaraskan. Phase kanonik 11 ditetapkan.                                                                                                                                                |
| 2026-12-08 | Phase 1 selesai. `packageManager` Bun ditambahkan, folder skeleton dibuat, clean install diverifikasi. Task hapus placeholder dipindah ke Phase 3 karena bergantung pada app shell.                                                                                                                                                       |
| 2026-12-08 | Phase 2 selesai. Token status/radius/density/surface, 6 preset, 21 primitive, theme provider/context, custom accent validation, ThemeSwitcher, ThemeCustomizer, preview `/`, dan Vitest logic.                                                                                                                                            |
| 2026-12-08 | Design system refinement. Border dekoratif dibuat soft, control surface diberi fill lembut, overlay memakai border + shadow, Sheet diberi padding 20-24px, preview diberi page wash dan sticky header.                                                                                                                                    |
| 2026-12-08 | Phase 3 selesai. AppShell, 4 mode sidebar, topbar, breadcrumb, mobile drawer, command palette, global search, user/notification menu, feedback states, Sonner, Zustand, navigation registry, `updateAppearance`, 11 placeholder route, redirect `/`, dan preview `/design-system`. Quality gate dan responsive QA 320-1920 lulus.         |
| 2026-12-08 | Review Phase 3. Perbaiki posisi tombol close Sheet, reset query command palette setelah `Ctrl/Cmd+K`, lebar NotificationMenu di 320px, dan focus ring input command palette.                                                                                                                                                              |
| 2026-12-09 | Phase 4 selesai. Shared data contracts, `AppError`, query helpers, env server/client, permission catalog, 4 domain feature contracts, central mock database, deterministic fixtures, repository/service layer, persistence adapter memory/localStorage, reset, composition provider, dan 99 unit/integration test.                        |
| 2026-12-09 | Phase 5 selesai. Mock auth 5 akun, session 8 jam, 9 auth route, permission helpers, auth/module guards, safe next, session-aware navigation dan UserMenu, `Role.key`, 23 permission, module/navigation/widget registry, 6 preset, AppConfig, dan 136 unit/integration test.                                                               |
| 2026-12-10 | Phase 6 selesai. Dashboard read model deterministik 180 hari, 6 preset, 10 widget, KPI primary/secondary, Recharts line/area/bar/donut, preset preview localStorage, date range 7/14/30/90, comparison period, quick actions permission-aware, chart palette per theme, QA empty/error, dan 165 unit/integration test.                    |
| 2026-12-10 | Phase 7 selesai. DataTable TanStack Table 9 server-side dan form RHF/Zod, CRUD users + bulk status, custom role key `custom_<slug>`, permission matrix, profile dan session sync, settings localStorage, notification center/preferences/menu, audit + actor receipt notification, permission route guard, dan 221 unit/integration test. |
| 2026-12-10 | Phase 8 selesai. Analytics preset-aware, reports + CSV/PDF interface, files nested folders + metadata upload/preview, billing tabs + simulation dialogs, audit filters/IP/detail, support ticket create/reply/status/feedback, support permissions, files/support MockDatabase contracts, dan 262 unit/integration test.                  |
| 2026-12-11 | Phase 9 selesai. DataTable dua mode, multi-sort, column visibility/ordering/resizing dengan layout localStorage, faceted filter multi-select, chip filter, CSV export seluruh filtered rows, CSV import users partial success, reports client mode, filter array users/support/audit, dan 294 unit/integration test.                      |
