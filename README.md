# Universal Admin Dashboard

Reusable, modular, backend-agnostic admin dashboard foundation built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, and shadcn/ui 4 on Base UI.

> **Status:** Phase 4 Core Infrastructure selesai. Dokumentasi di `docs/` adalah spesifikasi target. Status implementasi ada di [IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md). Repo berisi theme system, 25 primitive/utility UI, app shell dengan 4 mode sidebar, command palette, 11 top-level placeholder route, preview design system di `/design-system`, dan mock data foundation untuk users, roles, notifications, dan audit logs. Modul fitur, auth, dan API backend belum diimplementasikan.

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
| Validation      | Zod                                                 |
| Server guard    | server-only                                         |
| Package manager | Bun 1.4.0                                           |
| Planned data/UI | React Hook Form, TanStack Table, Recharts, Motion   |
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

Buka `http://localhost:3000`. `/` redirect ke `/dashboard`.

## Current Routes

| Route                                                                     | Isi                              |
| ------------------------------------------------------------------------- | -------------------------------- |
| `/dashboard`                                                              | Placeholder Phase 6              |
| `/users`, `/roles`, `/notifications`, `/settings`                         | Placeholder Phase 7              |
| `/analytics`, `/reports`, `/files`, `/billing`, `/audit-logs`, `/support` | Placeholder Phase 8              |
| `/design-system`                                                          | Preview Phase 2, tanpa app shell |

Shell Phase 3 publik, tanpa auth guard. Detail route, settings subpages, data layer, dan auth belum tersedia.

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

| Dokumen                                                                                | Isi                                        |
| -------------------------------------------------------------------------------------- | ------------------------------------------ |
| [PRD.md](./docs/PRD.md)                                                                | Product requirements, scope, acceptance    |
| [DESIGN.md](./docs/DESIGN.md)                                                          | Design system, token, layout, a11y         |
| [ARCHITECTURE.md](./docs/ARCHITECTURE.md)                                              | Stack, struktur, route, data, auth, config |
| [DEVELOPMENT.md](./docs/DEVELOPMENT.md)                                                | Setup, workflow, testing, deployment       |
| [COMPONENTS.md](./docs/COMPONENTS.md)                                                  | Katalog komponen dan API                   |
| [IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md)                                | Phase, task, status                        |
| [phase-2-design-system.md](./docs/specifications/phase-2-design-system.md)             | Spesifikasi teknis Phase 2                 |
| [phase-3-application-shell.md](./docs/specifications/phase-3-application-shell.md)     | Spesifikasi teknis Phase 3                 |
| [phase-4-core-infrastructure.md](./docs/specifications/phase-4-core-infrastructure.md) | Spesifikasi teknis Phase 4                 |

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

Authentication adalah simulasi UI. Mock authentication bukan sistem keamanan produksi. Jangan memakai credential asli. Authorization nyata harus dilakukan di backend.

## Adding Components

```bash
bunx shadcn@latest add button
```

Komponen masuk ke `components/ui`. Proyek memakai Base UI, bukan Radix. Ikuti API yang dihasilkan CLI.

## Current Limitations

- 25 primitive/utility UI, ThemeProvider, ThemeSwitcher, ThemeCustomizer, app shell, dan preview `/design-system` tersedia.
- Mock data foundation tersedia untuk users, roles, notifications, dan audit logs.
- Modul fitur dan mock auth belum ada.
- Shell publik tanpa auth guard sampai Phase 5.
- API repository, HTTP client, dan analytics/reports/files/billing/support contracts belum ada.
- Vitest tersedia; RTL dan E2E belum.
- `/` redirect ke `/dashboard`. Phase 3 hanya membuat placeholder top-level.
- Chart, advanced table, RHF, dan Motion masih planned.

Detail: [IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) §4.
