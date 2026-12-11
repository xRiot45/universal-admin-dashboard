# Universal Admin Dashboard

Reusable, modular, backend-agnostic admin dashboard foundation built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, and shadcn/ui 4 on Base UI.

> **Status:** Phase 9 Data Experience selesai. Dokumentasi di `docs/` adalah spesifikasi target. Status implementasi ada di [IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md). Repo berisi theme system, 25 primitive/utility UI, app shell dengan 4 mode sidebar, command palette, mock auth 5 akun, 9 auth route, permission-aware navigation, dashboard 6 preset dengan Recharts, CRUD users dan roles, permission matrix, profile dan session sync, workspace settings, notification center, analytics preset-aware, reports + CSV, DataTable server/client dengan multi-sort dan column layout, faceted filter, CSV import users, files dengan nested folders, billing read-only, audit logs, support ticket queue, mock data foundation, module/navigation/widget registry, serta AppConfig. API backend belum diimplementasikan.

## Overview

Universal Admin Dashboard menyediakan fondasi untuk aplikasi administrasi: dashboard, users, roles & permissions, settings, analytics, reports, files, billing, audit logs, support, notifications, mock authentication, theme customization, dan dashboard presets.

Tujuan utama: **Build Once, Reuse Everywhere.**

## Stack

| Category        | Technology                                          |
| --------------- | --------------------------------------------------- |
| Framework       | Next.js 16.4.6 App Router                           |
| Language        | TypeScript 5 strict                                 |
| UI runtime      | React 19.3.1                                        |
| Styling         | Tailwind CSS 4, CSS-first                           |
| Components      | shadcn/ui 4, Base UI                                |
| Icons           | Lucide React                                        |
| Theme           | next-themes                                         |
| State           | Zustand                                             |
| Toast           | Sonner                                              |
| Command palette | cmdk                                                |
| Validation      | Zod 4                                               |
| Forms           | React Hook Form 7.93 + `@hookform/resolvers` 7      |
| Data table      | TanStack Table 9.3.1                                |
| Server guard    | server-only                                         |
| Package manager | Bun 1.4.0                                           |
| Charts          | Recharts 3.11.3 + `react-is` 19.3.1                 |
| Planned UI      | Motion                                              |
| Testing         | Vitest unit/integration; RTL dan Playwright planned |

Detail status dependency: [ARCHITECTURE.md](./docs/ARCHITECTURE.md) §3.

## Requirements

- Node.js 20.9+.
- Bun 1.4+.
- Git.
- Browser modern.

## Quick Start

```bash
bun install
bun run dev
```

Buka `http://localhost:3000`. `/` redirect ke `/dashboard`, lalu auth guard mengarahkan ke `/login` bila belum ada session. Gunakan salah satu akun demo dengan password `demo1234`.

## Current Routes

| Route                                                                | Isi                                        |
| -------------------------------------------------------------------- | ------------------------------------------ |
| `/login`, `/register`, `/forgot-password`, `/reset-password`         | Auth page                                  |
| `/verify-email`, `/two-factor`                                       | Auth simulation                            |
| `/session-expired`, `/unauthorized`, `/access-denied`                | Auth state page                            |
| `/dashboard`                                                         | Dashboard 6 preset, butuh `dashboard.read` |
| `/users`, `/users/new`, `/users/[id]`                                | User CRUD, filter, bulk status             |
| `/roles`, `/roles/new`, `/roles/[id]`                                | Role CRUD dan permission matrix            |
| `/notifications`                                                     | Notification center dan preferences        |
| `/settings`, `/settings/general`, `/settings/appearance`             | Workspace dan personal settings            |
| `/settings/security`, `/settings/notifications`, `/settings/profile` | Policy, defaults, dan profile              |
| `/analytics`                                                         | Analytics preset-aware dan range           |
| `/reports`, `/reports/[id]`                                          | Report list/detail dan CSV                 |
| `/files`                                                             | Nested folders, upload metadata, preview   |
| `/billing`                                                           | Plans, usage, invoices, payment methods    |
| `/audit-logs`                                                        | Audit filter dan detail                    |
| `/support`, `/support/new`, `/support/[id]`                          | Ticket queue, create, detail               |
| `/design-system`                                                     | Preview Phase 2, tanpa auth guard          |

Route dashboard memakai `AuthGuard` dan `ModuleAccessGuard`. Item sidebar dan command palette difilter berdasarkan module enabled dan permission. Hanya login/logout yang nyata; delapan auth page lain mensimulasikan flow tanpa email, akun baru, atau perubahan password.

## Commands

| Command                | Fungsi             |
| ---------------------- | ------------------ |
| `bun run dev`          | Development server |
| `bun run build`        | Production build   |
| `bun run start`        | Production server  |
| `bun run lint`         | ESLint             |
| `bun run typecheck`    | TypeScript check   |
| `bun run format`       | Prettier write     |
| `bun run format:check` | Prettier check     |
| `bun run test`         | Vitest run         |
| `bun run test:watch`   | Vitest watch       |

Planned:

| Command            | Fungsi         |
| ------------------ | -------------- |
| `bun run test:e2e` | Playwright E2E |

Script E2E belum tersedia sampai phase testing.

## Project Structure

```text
app/
components/
features/
hooks/
lib/
stores/
infrastructure/
composition/
tests/
public/
docs/
```

Struktur lengkap: [ARCHITECTURE.md](./docs/ARCHITECTURE.md) §4.

## Documentation

| Dokumen                                                                                        | Isi                                        |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------ |
| [PRD.md](./docs/PRD.md)                                                                        | Product requirements, scope, acceptance    |
| [DESIGN.md](./docs/DESIGN.md)                                                                  | Design system, token, layout, a11y         |
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md)                                                      | Stack, struktur, route, data, auth, config |
| [DEVELOPMENT.md](./docs/DEVELOPMENT.md)                                                        | Setup, workflow, testing, deployment       |
| [COMPONENTS.md](./docs/COMPONENTS.md)                                                          | Katalog komponen dan API                   |
| [IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md)                                        | Phase, task, status                        |
| [phase-2-design-system.md](./docs/specifications/phase-2-design-system.md)                     | Spesifikasi teknis Phase 2                 |
| [phase-3-application-shell.md](./docs/specifications/phase-3-application-shell.md)             | Spesifikasi teknis Phase 3                 |
| [phase-4-core-infrastructure.md](./docs/specifications/phase-4-core-infrastructure.md)         | Spesifikasi teknis Phase 4                 |
| [phase-5-mock-auth-configuration.md](./docs/specifications/phase-5-mock-auth-configuration.md) | Spesifikasi teknis Phase 5                 |
| [phase-6-dashboard-system.md](./docs/specifications/phase-6-dashboard-system.md)               | Spesifikasi teknis Phase 6                 |
| [phase-7-core-modules.md](./docs/specifications/phase-7-core-modules.md)                       | Spesifikasi teknis Phase 7                 |
| [phase-8-advanced-modules.md](./docs/specifications/phase-8-advanced-modules.md)               | Spesifikasi teknis Phase 8                 |
| [phase-9-data-experience.md](./docs/specifications/phase-9-data-experience.md)                 | Spesifikasi teknis Phase 9                 |

## Configuration

Copy `.env.example` ke `.env.local`, lalu sesuaikan.

```env
NEXT_PUBLIC_APP_NAME="Universal Admin Dashboard"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_ENV="development"

DATA_SOURCE="mock"
API_BASE_URL=""
API_TIMEOUT="10000"
```

`DATA_SOURCE` adalah konfigurasi server-side. Jangan memakai `NEXT_PUBLIC_DATA_SOURCE`.

## Mock Authentication

Semua akun demo memakai password `demo1234`.

| Akun             | Email               | Role          |
| ---------------- | ------------------- | ------------- |
| Alex Super Admin | `alex@example.com`  | `super_admin` |
| Adam Admin       | `adam@example.com`  | `admin`       |
| Sarah Manager    | `sarah@example.com` | `manager`     |
| John Staff       | `john@example.com`  | `staff`       |
| Guest Viewer     | `guest@example.com` | `viewer`      |

Session disimpan di localStorage `uad-auth-session-v1` selama 8 jam dan disinkronkan lintas tab. Login dan logout nyata di UI. Register, forgot/reset password, verify email, dan two-factor adalah simulasi yang tidak mengirim email dan tidak mengubah password.

Authentication adalah simulasi UI. Mock authentication bukan sistem keamanan produksi. Password demo berada di bundle. Jangan memakai credential asli. Authorization nyata harus dilakukan di backend.

## Adding Components

```bash
bunx shadcn@latest add button
```

Komponen masuk ke `components/ui`. Proyek memakai Base UI, bukan Radix. Ikuti API yang dihasilkan CLI.

## Current Limitations

- 25 primitive/utility UI, ThemeProvider, ThemeSwitcher, ThemeCustomizer, app shell, dan preview `/design-system` tersedia.
- Mock data foundation tersedia untuk users, roles, notifications, audit logs, files, dan support; reports/billing memakai fixture read-only.
- Mock auth, 9 auth route, session, permission helpers, route guards, dan permission-aware navigation tersedia.
- Module/navigation/widget registry, 6 preset definition, dan AppConfig tersedia.
- Dashboard, Core Modules, dan Advanced Modules berjalan: users, roles, profile, settings, notifications, analytics, reports, files, billing, audit logs, dan support.
- DataTable server/client, multi-sort, column visibility/ordering/resizing, faceted filter, CSV export, dan CSV import users tersedia.
- Workspace settings dan personal notification preferences disimpan di localStorage, bukan MockDatabase.
- File binary tidak dipersist; preview hanya untuk sesi upload saat ini.
- Billing read-only; plan change dan payment method hanya dialog simulasi.
- Support ticket create/reply/status memakai `support.create`/`support.update` dan menulis audit log.
- CSV export memakai seluruh filtered rows dan hanya kolom visible; batas 1000 baris.
- CSV import users maksimum 50 baris/1 MB dan membuat audit + notification per user.
- Demo login tetap memakai 5 fixture account; profile edit tidak mengubah credential login.
- API repository, HTTP client, dan backend contracts belum ada.
- Register, reset password, verify email, dan two-factor belum mengirim email atau mengubah data.
- Vitest tersedia; RTL dan E2E belum.
- `/` redirect ke `/dashboard`; `/design-system` tetap dapat dibuka tanpa login.
- Motion masih planned. Chart memakai Recharts.

Detail: [IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) §4.
