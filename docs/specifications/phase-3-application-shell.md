# Phase 3 — Application Shell Technical Specification

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Phase 3 Application Shell Technical Specification                                                                                                                                             |
| Produk              | Universal Admin Dashboard                                                                                                                                                                     |
| Versi dokumen       | 1.0.0                                                                                                                                                                                         |
| Versi produk        | 0.0.1                                                                                                                                                                                         |
| Status              | Implemented — Verified                                                                                                                                                                        |
| Bahasa              | Indonesia                                                                                                                                                                                     |
| Terakhir diperbarui | 2026-12-08                                                                                                                                                                                    |
| Phase               | 3 — Application Shell                                                                                                                                                                         |
| Dokumen terkait     | [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), [DESIGN.md](../DESIGN.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [COMPONENTS.md](../COMPONENTS.md), [DEVELOPMENT.md](../DEVELOPMENT.md) |

Dokumen ini adalah spesifikasi teknis Phase 3. Implementasi tidak boleh menyimpang tanpa memperbarui spec ini dan dokumen terkait.

## Daftar Isi

1. Decision Log
2. Scope & Non-Goals
3. Baseline Codebase
4. Route & Page Scope
5. Navigation Registry
6. Shell Architecture
7. Sidebar
8. Topbar
9. Mobile Navigation
10. Command Palette & Global Search
11. User & Notification Menus
12. State Management
13. Appearance Update API
14. Feedback States
15. Toaster
16. File Plan
17. Testing
18. Implementation Order
19. Verification & Acceptance
20. Documentation Updates
21. Risks & Trade-offs

---

## 1. Decision Log

| Topik           | Keputusan                                                           |
| --------------- | ------------------------------------------------------------------- |
| `/`             | Redirect ke `/dashboard`                                            |
| Design preview  | Pindah ke `/design-system`, tidak masuk nav, dihapus Phase 6/11     |
| Halaman         | 11 top-level placeholder + `/design-system`                         |
| Navigasi        | Registry minimal di `composition/registries/navigation.registry.ts` |
| Sidebar mode    | `AppearanceConfig.sidebar.variant` satu-satunya sumber              |
| Zustand         | `mobileOpen`, command palette, bukan variant/collapsed              |
| Mode sidebar    | Expanded, collapsed, icon-only, floating                            |
| Layout menu     | Sidebar footer, memakai `updateAppearance`                          |
| Global search   | Trigger Command Palette yang sama                                   |
| Command palette | Nav search minimal; actions Phase 10                                |
| User menu       | Demo user statis, logout disabled                                   |
| Notifications   | Empty state jujur                                                   |
| Auth            | Shell publik, tanpa guard sampai Phase 5                            |
| Grup nav        | Overview, Manage, Analyze, Operate, System                          |
| Theme           | ThemeSwitcher topbar; customizer tetap di `/design-system`          |
| Testing         | Vitest logic + manual browser                                       |

---

## 2. Scope & Non-Goals

### 2.1. Scope

- Route group `(dashboard)` dan AppShell.
- 11 landing page top-level dengan placeholder jujur.
- Navigation registry minimal.
- Sidebar 4 mode + layout menu.
- Topbar advanced.
- Breadcrumb dari navigation registry.
- Mobile drawer.
- Command palette navigasi.
- Global search trigger.
- User menu demo.
- Notification menu empty state.
- Zustand sidebar mobile state dan command palette.
- `updateAppearance` untuk perubahan layout langsung.
- EmptyState, ErrorState, LoadingState.
- Toaster Sonner.
- Vitest logic.

### 2.2. Non-Goals

- Auth guard dan login flow.
- Data layer, mock repository, mock data.
- Dashboard widgets dan chart.
- Detail page (`/users/[id]`, `/reports/[id]`, dst).
- Settings subpages.
- Permission filtering.
- Module disabled filtering.
- Command palette actions/search provider.
- Multi-tab navigation.
- Advanced shortcut manager.
- RTL dan Playwright.
- Workspace selector dan multi-tenant.
- Quick Actions yang belum punya module nyata.

---

## 3. Baseline Codebase

| Item       | Kondisi                                         |
| ---------- | ----------------------------------------------- |
| Framework  | Next.js 16.4.6 App Router                       |
| UI         | 21 primitive shadcn + theme engine Phase 2      |
| Routing    | Hanya `/` design system preview                 |
| Layout     | Root layout + ThemeProvider + Toaster belum ada |
| Navigation | Belum ada registry                              |
| State      | Belum ada Zustand                               |
| Test       | Vitest installed                                |
| Auth       | Belum ada                                       |

Aturan baseline:

- Tidak mengubah primitive Phase 2 kecuali diperlukan.
- Base UI memakai `render`, bukan `asChild` Radix.
- `cn` dari `@/lib/utils`.
- Soft border dan sheet padding Phase 2 dipertahankan.
- Tidak menambah runtime dependency di luar `zustand`, `sonner`, dan `cmdk`.

---

## 4. Route & Page Scope

### 4.1. Route Map Phase 3

| Route            | Isi                           | Phase |
| ---------------- | ----------------------------- | ----- |
| `/`              | Redirect `/dashboard`         | 3     |
| `/dashboard`     | Placeholder dashboard         | 6     |
| `/users`         | Placeholder users             | 7     |
| `/roles`         | Placeholder roles             | 7     |
| `/notifications` | Placeholder notifications     | 7     |
| `/settings`      | Placeholder settings          | 7     |
| `/analytics`     | Placeholder analytics         | 8     |
| `/reports`       | Placeholder reports           | 8     |
| `/files`         | Placeholder files             | 8     |
| `/billing`       | Placeholder billing           | 8     |
| `/audit-logs`    | Placeholder audit logs        | 8     |
| `/support`       | Placeholder support           | 8     |
| `/design-system` | Design system preview Phase 2 | 2     |

Tidak membuat:

- `/users/new`, `/users/[id]`.
- `/roles/[id]`.
- `/reports/[id]`.
- `/support/[id]`.
- `/settings/*`.
- Auth routes.

### 4.2. App Directory

```text
app/
├── (dashboard)/
│   ├── analytics/page.tsx
│   ├── audit-logs/page.tsx
│   ├── billing/page.tsx
│   ├── dashboard/page.tsx
│   ├── files/page.tsx
│   ├── notifications/page.tsx
│   ├── reports/page.tsx
│   ├── roles/page.tsx
│   ├── settings/page.tsx
│   ├── support/page.tsx
│   ├── users/page.tsx
│   ├── error.tsx
│   ├── loading.tsx
│   └── layout.tsx
├── design-system/page.tsx
├── page.tsx
└── layout.tsx
```

### 4.3. Page Composition

`app/(dashboard)/layout.tsx`:

```tsx
import { AppShell } from "@/components/layout/app-shell"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AppShell>{children}</AppShell>
}
```

Page module:

```tsx
import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Users | Universal Admin Dashboard",
}

export default function UsersPage() {
  return <ModulePlaceholder moduleId="users" />
}
```

Aturan:

- Page tipis.
- Tidak ada data layer.
- Tidak ada business logic.
- Placeholder menyebut phase module.
- Metadata per page.
- `app/page.tsx` memakai `redirect("/dashboard")`.

### 4.4. Module Placeholder Mapping

| Module                                                              | Phase   |
| ------------------------------------------------------------------- | ------- |
| `dashboard`                                                         | Phase 6 |
| `users`, `roles`, `notifications`, `settings`                       | Phase 7 |
| `analytics`, `reports`, `files`, `billing`, `audit-logs`, `support` | Phase 8 |

`ModulePlaceholder` menampilkan:

- PageHeader: label + description dari navigation registry.
- EmptyState: "This module arrives in Phase X."
- Action: link "Back to dashboard".
- Tidak ada fake chart atau statistik.

### 4.5. Design System Route

- Existing `app/page.tsx` preview dipindah ke `app/design-system/page.tsx`.
- Metadata: "Design System | Universal Admin Dashboard".
- Tidak masuk navigation registry.
- Tidak menampilkan app shell.
- Dihapus pada Phase 6/11.

---

## 5. Navigation Registry

File: `composition/registries/navigation.registry.ts`.

### 5.1. Types

```ts
export type NavigationGroupId =
  "overview" | "manage" | "analyze" | "operate" | "system"

export type NavigationItemId =
  | "dashboard"
  | "users"
  | "roles"
  | "analytics"
  | "reports"
  | "files"
  | "billing"
  | "audit-logs"
  | "support"
  | "notifications"
  | "settings"

export type NavigationIconName =
  | "layout-dashboard"
  | "users"
  | "shield-check"
  | "chart-line"
  | "file-text"
  | "folder-closed"
  | "credit-card"
  | "scroll-text"
  | "life-buoy"
  | "bell"
  | "settings"

export interface NavigationGroup {
  id: NavigationGroupId
  label: string
}

export interface NavigationItem {
  id: NavigationItemId
  label: string
  href: string
  icon: NavigationIconName
  group: NavigationGroupId
  description: string
}
```

### 5.2. Groups

| Group      | Label    | Items                               |
| ---------- | -------- | ----------------------------------- |
| `overview` | Overview | Dashboard                           |
| `manage`   | Manage   | Users, Roles                        |
| `analyze`  | Analyze  | Analytics, Reports                  |
| `operate`  | Operate  | Files, Billing, Audit Logs, Support |
| `system`   | System   | Notifications, Settings             |

Urutan item:

1. Dashboard.
2. Users.
3. Roles.
4. Analytics.
5. Reports.
6. Files.
7. Billing.
8. Audit Logs.
9. Support.
10. Notifications.
11. Settings.

### 5.3. Icons

Mapping icon identifier ke Lucide:

| ID                 | Lucide            |
| ------------------ | ----------------- |
| `layout-dashboard` | `LayoutDashboard` |
| `users`            | `Users`           |
| `shield-check`     | `ShieldCheck`     |
| `chart-line`       | `ChartLine`       |
| `file-text`        | `FileText`        |
| `folder-closed`    | `FolderClosed`    |
| `credit-card`      | `CreditCard`      |
| `scroll-text`      | `ScrollText`      |
| `life-buoy`        | `LifeBuoy`        |
| `bell`             | `Bell`            |
| `settings`         | `Settings`        |

Jangan memakai dynamic import berdasarkan string arbitrer. Mapping terkontrol di `components/navigation/nav-icon.tsx`.

### 5.4. Helpers

File: `lib/utils/navigation.ts`.

```ts
export interface BreadcrumbItem {
  label: string
  href?: string
}

export function getNavigationItemById(id: NavigationItemId): NavigationItem

export function getActiveNavigationItem(
  pathname: string
): NavigationItem | undefined

export function getBreadcrumbs(pathname: string): BreadcrumbItem[]

export function filterNavigationItems(query: string): NavigationItem[]
```

Aturan:

- Active match: exact `pathname === href` atau `pathname.startsWith(href + "/")`.
- Jika lebih dari satu match, pilih `href` terpanjang.
- Breadcrumb: group label + item label; dashboard hanya "Dashboard".
- Group tidak menjadi link.
- Active item tidak menjadi link di breadcrumb.
- Filter case-insensitive pada label, description, dan group label.
- Query kosong mengembalikan semua item.

---

## 6. Shell Architecture

### 6.1. Composition

```text
AppShell
├── Skip link
├── TooltipProvider
├── AppSidebar (desktop only)
├── Main column
│   ├── AppHeader
│   └── main#main-content
├── MobileNav (Sheet)
└── CommandPalette
```

`Toaster` berada di root layout, bukan AppShell.

### 6.2. AppShell

File: `components/layout/app-shell.tsx`.

```tsx
"use client"

export function AppShell({ children }: { children: React.ReactNode })
```

Tanggung jawab:

- Membaca `usePathname`.
- Membaca `config.sidebar.variant`.
- Membaca Zustand mobile state dan command palette state.
- Menghitung active item dan breadcrumbs.
- Menyusun sidebar, header, main, mobile nav, command palette.
- Menangani shortcut `Ctrl/Cmd + K` dan `Ctrl/Cmd + B`.
- Menutup mobile nav saat route berubah melalui `onNavigate`.

Struktur:

```tsx
<TooltipProvider>
  <a href="#main-content" className="sr-only focus:not-sr-only ...">
    Skip to content
  </a>
  <div className="min-h-svh bg-muted/20">
    <AppSidebar ... />
    <div className={cn("flex min-h-svh flex-col", contentOffset)}>
      <AppHeader ... />
      <main
        id="main-content"
        className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8"
      >
        {children}
      </main>
    </div>
    <MobileNav ... />
    <CommandPalette />
  </div>
</TooltipProvider>
```

### 6.3. Content Offset

| Variant   | Sidebar        | Main offset                  |
| --------- | -------------- | ---------------------------- |
| expanded  | 256px fixed    | `lg:pl-64`                   |
| collapsed | 72px fixed     | `lg:pl-[72px]`               |
| icon-only | 64px fixed     | `lg:pl-16`                   |
| floating  | 256px detached | `lg:pl-[calc(16rem+1.5rem)]` |

- Offset hanya berlaku `lg` ke atas.
- Mobile content tidak memiliki offset.
- Transition padding 200ms, reduced motion dihormati.
- Background shell `bg-muted/20`.
- Main max width 1600px.

### 6.4. Header Height

- `h-14` (56px).
- Sticky `top-0`.
- `z-30`.
- Border bottom soft.
- Backdrop blur dengan `bg-background/85`.
- Main content `scroll-padding-top` tidak diperlukan karena anchor nav tidak dipakai.

---

## 7. Sidebar

File: `components/layout/app-sidebar.tsx`.

### 7.1. Structure

```text
AppSidebar
├── Brand
├── Navigation groups
└── Footer
    ├── Demo workspace
    └── SidebarLayoutMenu
```

Sidebar desktop hanya tampil `lg` ke atas.

### 7.2. Mode

| Mode      | Width | Brand        | Group label      | Footer                |
| --------- | ----: | ------------ | ---------------- | --------------------- |
| expanded  |   256 | Mark + name  | Ya               | Demo workspace + menu |
| collapsed |    72 | Mark         | Tidak, separator | Menu icon             |
| icon-only |    64 | Mark minimal | Tidak            | Menu icon             |
| floating  |   256 | Mark + name  | Ya               | Demo workspace + menu |

Floating:

- `fixed left-3 top-3 bottom-3`.
- Width 256.
- `rounded-2xl border border-border bg-sidebar shadow-lg`.
- Main offset `calc(16rem + 1.5rem)`.

Expanded/collapsed/icon-only:

- `fixed inset-y-0 left-0`.
- Border right soft.
- Background `bg-sidebar`.

### 7.3. Brand

- Link ke `/dashboard`.
- Mark `UA`: `grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground`.
- Nama "Universal Admin" hanya expanded/floating.
- Subtitle "Demo workspace" hanya expanded/floating.

### 7.4. Navigation

- `<nav aria-label="Primary">`.
- Group label `text-xs font-medium text-muted-foreground`.
- Item `<Link>`.
- Active: `aria-current="page"`, `bg-sidebar-accent`, `text-sidebar-accent-foreground`, `font-medium`.
- Hover: `hover:bg-sidebar-accent/60`.
- Active state tidak hanya warna: font weight + background + `aria-current`.
- Collapsed/icon-only: Tooltip `side="right"`; label only in tooltip.
- Group separator memakai `Separator` saat label hidden.
- Icon `size-4`, `aria-hidden`.
- Item height minimal 36px; touch target 44px di mobile.

### 7.5. Footer

- Expanded/floating:
  - Label "Demo workspace".
  - Sub-label "Local template".
  - `SidebarLayoutMenu` trigger.
- Collapsed/icon-only:
  - Icon-only trigger dengan accessible name dan tooltip.
- Layout menu:
  - DropdownMenu.
  - Item: Expanded, Collapsed, Icon-only, Floating.
  - Item aktif memakai check.
  - Memilih item memanggil `updateAppearance({ sidebar: { variant } })`.
  - Sukses: toast `Sidebar layout updated.`
  - Gagal: toast error.
- Mobile drawer tidak menampilkan layout menu.

### 7.6. Toggle Behavior

`getToggledSidebarVariant`:

| Current   | Next      |
| --------- | --------- |
| expanded  | collapsed |
| collapsed | expanded  |
| icon-only | expanded  |
| floating  | expanded  |

Topbar toggle dan `Ctrl/Cmd + B` memakai fungsi ini.

---

## 8. Topbar

File: `components/layout/app-header.tsx`.

### 8.1. Layout

```text
AppHeader
├── Mobile menu button
├── Desktop sidebar toggle
├── Breadcrumbs (desktop)
└── Right controls
    ├── GlobalSearch
    ├── ThemeSwitcher icon
    ├── NotificationMenu
    └── UserMenu
```

- Height 56px.
- Sticky top.
- Border bottom soft.
- Backdrop blur.
- Breadcrumb hidden below `md`.
- Quick Actions tidak dibuat sampai ada module action nyata.

### 8.2. Sidebar Toggle

- Desktop only.
- Icon `PanelLeftClose` jika expanded/floating.
- Icon `PanelLeftOpen` jika collapsed/icon-only.
- `aria-label` "Collapse sidebar" / "Expand sidebar".
- Klik memanggil `updateAppearance({ sidebar: { variant: getToggled... } })`.
- Keyboard shortcut `Ctrl/Cmd + B` memakai fungsi yang sama.

### 8.3. Breadcrumbs

- Desktop only.
- Sumber: `getBreadcrumbs(pathname)`.
- Current page tidak link.
- Group label muted.
- Separator `ChevronRightIcon`.
- Truncation item panjang.
- `aria-label="Breadcrumb"`.

### 8.4. GlobalSearch

File: `components/navigation/global-search.tsx`.

Desktop:

- Button outline compact.
- Search icon.
- Teks "Search".
- Kbd `⌘K` (atau `Ctrl K`).
- `aria-label="Open search"`.

Mobile:

- Icon-only button.
- `aria-label="Open search"`.

Klik membuka command palette. Tidak ada dropdown hasil duplikat.

### 8.5. ThemeSwitcher

- Tambah variant `icon`.
- Trigger icon-only `Sun/Moon/Monitor`.
- Accessible name "Theme: Light" dan seterusnya.
- Dropdown berisi Light, Dark, System.
- `variant="icon"` dipakai topbar.
- `variant="dropdown"` / `segmented` tetap tersedia untuk halaman lain.

### 8.6. Mobile Topbar

Urutan:

1. Menu button.
2. Brand mark `UA`; nama hanya `sm` ke atas.
3. Spacer.
4. Search icon.
5. Theme icon.
6. Notification.
7. Avatar.

- Semua icon button minimal 36px; touch target 44px di mobile.
- Breadcrumb, quick actions, dan layout menu tidak tampil.
- Tidak ada horizontal scroll.

---

## 9. Mobile Navigation

File: `components/layout/mobile-nav.tsx`.

- Sheet `side="left"`.
- Controlled oleh `useSidebarStore`.
- Width `min(88vw, 320px)`.
- Padding `p-5`.
- Header: brand, `SheetTitle` "Navigation", `SheetDescription` optional.
- Body: nav groups expanded.
- Footer: "Demo workspace".
- Link click: close drawer + navigate.
- Escape/backdrop/tombol close menutup.
- Focus trap dan return focus dari Sheet.
- Tidak menampilkan layout menu.
- Body scroll di belakang tidak aktif saat terbuka.

---

## 10. Command Palette & Global Search

### 10.1. Install

```bash
bun add zustand sonner cmdk
bunx shadcn@latest add -y command sonner
```

Peringatan:

- CLI akan overwrite `button.tsx`, `input.tsx`, `textarea.tsx`, `dialog.tsx`.
- Backup keempat file sebelum CLI.
- Restore setelah CLI.
- Verifikasi diff hanya menambah `command.tsx`, `input-group.tsx`, `sonner.tsx`.
- Jangan biarkan CLI menghapus soft border/fill Phase 2.

### 10.2. CommandPalette

File: `components/navigation/command-palette.tsx`.

```tsx
<CommandDialog open={open} onOpenChange={setOpen}>
  <CommandInput placeholder="Search pages..." aria-label="Search pages" />
  <CommandList>
    <CommandEmpty>No pages found.</CommandEmpty>
    {groups.map(...)}
  </CommandList>
</CommandDialog>
```

Isi item:

- Icon.
- Label.
- Description.
- Group label kanan.
- Value filter: label + description + group.

Behavior:

- `Ctrl/Cmd + K` buka/tutup.
- Arrow up/down dan Enter dari cmdk.
- Escape close.
- Focus input saat open.
- Pilih item: close palette lalu `router.push(item.href)`.
- Empty state ketika query tidak cocok.
- Tidak ada network/loading.
- Tidak ada actions/search provider sampai Phase 10.

### 10.3. Shortcut

- `Ctrl/Cmd + K`: toggle command palette.
- `Ctrl/Cmd + B`: toggle sidebar variant.
- Abaikan `Ctrl/Cmd + B` saat fokus di input, textarea, select, atau contenteditable.
- `preventDefault()` untuk shortcut yang ditangani.
- Shortcut lain (`Ctrl/Cmd + /`, `?`) Phase 10.

---

## 11. User & Notification Menus

### 11.1. UserMenu

File: `components/navigation/user-menu.tsx`.

Demo user:

```ts
export const SHELL_USER = {
  name: "Alex Super Admin",
  email: "alex@example.com",
  initials: "AS",
  label: "Demo account",
}
```

Trigger:

- Avatar fallback `AS`.
- Nama tampil desktop, avatar saja mobile.
- `aria-label="Open user menu"`.

Content:

- Label nama.
- Email.
- Badge "Demo account".
- Separator.
- Account settings -> `/settings` (Link).
- Sign out disabled dengan label "Sign out (Phase 5)".
- Tidak ada mock login/logout.

### 11.2. NotificationMenu

File: `components/navigation/notification-menu.tsx`.

- Trigger bell icon.
- `aria-label="Notifications"`.
- Dropdown width 320.
- Header "Notifications".
- Empty state:
  - `BellOff` icon.
  - "No notifications yet."
  - "Notification center arrives in Phase 7."
- Link "Open notification center" -> `/notifications`.
- Tidak ada unread badge palsu.

---

## 12. State Management

### 12.1. Zustand

File: `stores/sidebar.store.ts`.

```ts
interface SidebarState {
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
  toggleMobile: () => void
}
```

File: `stores/command-palette.store.ts`.

```ts
interface CommandPaletteState {
  open: boolean
  setOpen: (open: boolean) => void
  toggle: () => void
}
```

Aturan:

- Tidak persist ke localStorage.
- Tidak menyimpan variant/collapsed; itu milik AppearanceConfig.
- Tidak menyimpan server data.
- Mobile nav ditutup lewat `onNavigate`, bukan effect pathname.
- Overlay store tidak dibuat; menu topbar memakai state internal komponen.

### 12.2. AppearanceConfig

- `sidebar.variant` tetap di `AppearanceConfig`.
- Nilai: `expanded`, `collapsed`, `icon-only`, `floating`.
- Disimpan oleh AppearanceProvider.
- `updateAppearance` menjadi API resmi untuk perubahan dari shell.

---

## 13. Appearance Update API

File: `components/theme/appearance-provider.tsx`.

Tambahkan ke context:

```ts
updateAppearance: (patch: Partial<AppearanceConfig>) => AppearanceApplyResult
```

Behavior:

1. Merge `config` (bukan draft) dengan patch.
2. Validasi custom accent jika ada.
3. Simpan ke localStorage.
4. Update store.
5. Clear draft override.
6. Apply ke DOM.
7. Return `{ ok: true }` atau `{ ok: false, error }`.

Aturan:

- Dipakai Layout menu dan sidebar toggle.
- Tidak memakai draft/Apply manual.
- Jika gagal simpan/validasi, UI menampilkan toast error.
- Jika ada draft customizer di tab lain, draft tersebut tidak boleh menimpa hasil update.

Update dokumen:

- ARCHITECTURE ThemeConfig/AppearanceContext.
- COMPONENTS ThemeProvider/Appearance API.
- Spec Phase 2 integration note.

---

## 14. Feedback States

### 14.1. EmptyState

File: `components/feedback/empty-state.tsx`.

```ts
interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
  className?: string
}
```

Visual:

- Centered, max width.
- Soft dashed border atau muted surface.
- Icon dalam soft accent surface.
- Title, description, action.
- Tidak memakai ilustrasi generik.

### 14.2. ErrorState

File: `components/feedback/error-state.tsx`.

```ts
interface ErrorStateProps {
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
}
```

- `AlertCircle` icon.
- Tidak menampilkan stack trace.
- Retry button jika `onRetry`.
- Dipakai `app/(dashboard)/error.tsx`.

### 14.3. LoadingState

File: `components/feedback/loading-state.tsx`.

```ts
interface LoadingStateProps {
  label?: string
  rows?: number
  className?: string
}
```

- Skeleton rows.
- `role="status"`, `aria-live="polite"`.
- Label default "Loading content".
- Dipakai `app/(dashboard)/loading.tsx`.

### 14.4. ModulePlaceholder

File: `components/layout/module-placeholder.tsx`.

- Props `moduleId: NavigationItemId`.
- Lookup nav item.
- Phase map.
- PageHeader + EmptyState.
- Action "Back to dashboard".
- Tidak ada chart/data palsu.

---

## 15. Toaster

- Install `sonner`.
- `components/ui/sonner.tsx` dari shadcn.
- Mount di root layout:

```tsx
<ThemeProvider>
  <Toaster position="bottom-right" closeButton />
  {children}
</ThemeProvider>
```

- Toaster mengikuti theme aktif.
- Dipakai untuk feedback layout sidebar.
- Tidak dipakai untuk setiap navigasi.

---

## 16. File Plan

### 16.1. Create

```text
composition/registries/navigation.registry.ts
lib/utils/navigation.ts
lib/utils/sidebar.ts
stores/sidebar.store.ts
stores/command-palette.store.ts

components/layout/app-shell.tsx
components/layout/app-sidebar.tsx
components/layout/sidebar-nav.tsx
components/layout/sidebar-layout-menu.tsx
components/layout/app-header.tsx
components/layout/mobile-nav.tsx
components/layout/page-header.tsx
components/layout/module-placeholder.tsx

components/navigation/breadcrumbs.tsx
components/navigation/nav-icon.tsx
components/navigation/global-search.tsx
components/navigation/command-palette.tsx
components/navigation/notification-menu.tsx
components/navigation/user-menu.tsx

components/feedback/empty-state.tsx
components/feedback/error-state.tsx
components/feedback/loading-state.tsx

components/ui/command.tsx
components/ui/input-group.tsx
components/ui/sonner.tsx

app/(dashboard)/layout.tsx
app/(dashboard)/loading.tsx
app/(dashboard)/error.tsx
app/(dashboard)/dashboard/page.tsx
app/(dashboard)/users/page.tsx
app/(dashboard)/roles/page.tsx
app/(dashboard)/notifications/page.tsx
app/(dashboard)/settings/page.tsx
app/(dashboard)/analytics/page.tsx
app/(dashboard)/reports/page.tsx
app/(dashboard)/files/page.tsx
app/(dashboard)/billing/page.tsx
app/(dashboard)/audit-logs/page.tsx
app/(dashboard)/support/page.tsx
app/design-system/page.tsx
```

### 16.2. Modify

```text
app/page.tsx                         -> redirect /dashboard
app/layout.tsx                       -> metadata + Toaster
components/theme/theme-switcher.tsx  -> variant icon
components/theme/appearance-provider.tsx -> updateAppearance
components/theme/index.ts            -> export updateAppearance type if needed
package.json / bun.lock              -> zustand, sonner, cmdk
docs/ARCHITECTURE.md
docs/DESIGN.md
docs/COMPONENTS.md
docs/IMPLEMENTATION_PLAN.md
README.md
```

### 16.3. Move

```text
app/page.tsx preview -> app/design-system/page.tsx
```

Root `app/page.tsx` diganti redirect.

### 16.4. Not Touched

```text
components/ui Phase 2 primitives except backup/restore
features/
infrastructure/
app/(auth)
```

---

## 17. Testing

### 17.1. Vitest

File:

```text
tests/unit/shell/navigation.test.ts
tests/unit/shell/sidebar.test.ts
tests/unit/shell/command-palette.test.ts
```

Kasus:

- Group dan item unik.
- Semua href diawali `/`.
- `getNavigationItemById` mengembalikan item benar.
- Active match exact dan nested.
- Longest prefix menang.
- Breadcrumb dashboard dan module.
- Filter case-insensitive.
- `getToggledSidebarVariant` untuk 4 mode.
- Zustand sidebar toggle.
- Zustand command palette toggle.
- Registry tidak mengandung duplicate id/href.

### 17.2. Manual Browser

- `/` redirect.
- `/design-system` masih render.
- Sidebar expanded/collapsed/icon-only/floating.
- Layout menu + persistence reload.
- Topbar toggle dan `Ctrl/Cmd+B`.
- Mobile drawer 320/375.
- Focus trap, Escape, return focus.
- Command palette `Ctrl/Cmd+K`, filter, arrow, Enter, empty state.
- Global search trigger.
- Notification empty state.
- User menu.
- Theme switcher icon.
- Breadcrumb desktop, hidden mobile.
- Active route.
- 768, 1024, 1280, 1440, 1920.
- No overflow, no console errors.
- Reduced motion.

### 17.3. Quality Gate

```bash
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
```

---

## 18. Implementation Order

1. Tulis spec ini.
2. Install `zustand`, `sonner`, `cmdk`.
3. Backup 4 primitive; shadcn add `command` + `sonner`; restore.
4. Buat nav registry + helper + tests.
5. Buat Zustand stores + tests.
6. Tambah `updateAppearance`.
7. Buat feedback states.
8. Buat sidebar, nav, layout menu.
9. Buat header, breadcrumb, global search, theme switcher icon.
10. Buat command palette, user menu, notification menu.
11. Buat AppShell, mobile nav, skip link.
12. Buat route group, 11 pages, loading/error, `/` redirect, `/design-system`.
13. Mount Toaster, update metadata.
14. Update docs.
15. Quality gate + browser QA.

---

## 19. Verification & Acceptance

### 19.1. Acceptance Mapping

| Phase 3 Task            | Bukti                             |
| ----------------------- | --------------------------------- |
| AppShell                | `components/layout/app-shell.tsx` |
| AppSidebar 4 mode       | Sidebar + layout menu + tests     |
| AppHeader               | Topbar components                 |
| Breadcrumbs             | `getBreadcrumbs` + UI             |
| PageHeader              | Component + pages                 |
| MobileNav               | Sheet + focus test                |
| UserMenu                | Demo user + settings link         |
| NotificationMenu        | Empty state                       |
| CommandPalette shell    | Nav search + shortcut             |
| GlobalSearch shell      | Trigger palette                   |
| Sonner                  | Toaster + layout toast            |
| Empty/Error/Loading     | Components + route files          |
| Sidebar state Zustand   | mobile store                      |
| Command palette Zustand | palette store                     |
| Overlay state           | Not needed; documented            |
| Responsive QA           | 320-1920                          |
| Replace preview `/`     | Redirect + `/design-system`       |

### 19.2. Acceptance Checklist

- [ ] Sidebar desktop dan mobile berfungsi.
- [ ] Keyboard navigation.
- [ ] Focus management drawer.
- [ ] Active route jelas.
- [ ] Tidak ada overflow tidak terkendali.
- [ ] Theme-compatible.
- [ ] 4 sidebar mode berfungsi dan tersimpan.
- [ ] Command palette dan search trigger berfungsi.
- [ ] Empty/error/loading state tersedia.
- [ ] Placeholder pages jujur.
- [ ] `/design-system` tetap dapat diakses.
- [ ] Quality gate lulus.

---

## 20. Documentation Updates

| Dokumen                                            | Perubahan                                                                              |
| -------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `docs/ARCHITECTURE.md`                             | Route pages, shell components, navigation registry, Zustand stores, `updateAppearance` |
| `docs/DESIGN.md`                                   | Sidebar modes, topbar, breadcrumb placement, mobile topbar                             |
| `docs/COMPONENTS.md`                               | Layout/navigation/feedback statuses + APIs; ThemeSwitcher icon variant                 |
| `docs/DEVELOPMENT.md`                              | Command/testing only if tooling changes                                                |
| `docs/IMPLEMENTATION_PLAN.md`                      | Phase 3 status, spec link, snapshot, gaps, change log                                  |
| `README.md`                                        | Phase 3 status, routes, shell, limitations                                             |
| `docs/specifications/phase-3-application-shell.md` | Status final                                                                           |

---

## 21. Risks & Trade-offs

| Risiko                                    | Dampak                        | Mitigasi                               |
| ----------------------------------------- | ----------------------------- | -------------------------------------- |
| shadcn command/sonner overwrite primitive | Soft border Phase 2 hilang    | Backup + restore + diff check          |
| Floating sidebar offset                   | Konten tertutup/terlalu lebar | Render check 1024-1920                 |
| Topbar mobile padat                       | Overflow                      | Icon-only + brand text hidden at 320   |
| Ctrl/Cmd+B konflik browser                | Bookmark sidebar terbuka      | preventDefault + guard input           |
| Appearance update clears draft            | Draft customizer hilang       | Shell dan customizer di route terpisah |
| Placeholder route mismatch                | Nav link 404                  | Registry + page test                   |
| No auth                                   | Shell publik                  | Dinyatakan eksplisit; Phase 5          |
| cmdk dependency                           | Bundle bertambah              | Hanya command palette                  |
| Command palette focus                     | Pengguna keyboard tidak bisa  | cmdk + focus test                      |
| Breadcrumb future detail                  | Tidak ada detail route        | Helper siap untuk Phase 7/8            |

---

**Status spec:** Implemented — Verified. Implementasi mengikuti kontrak ini. Verifikasi: format, lint, typecheck, 40 unit test, production build, browser QA 320, 375, 390, 768, 1024, 1280, 1440, dan 1920; light/dark; 4 sidebar mode; command palette; drawer focus/Escape; redirect `/`; `/design-system`; no horizontal overflow; no console errors.
