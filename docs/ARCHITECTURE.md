# ARCHITECTURE.md

**Universal Admin Dashboard — Software Architecture**

| Metadata            | Detail                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Software Architecture Specification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Produk              | Universal Admin Dashboard                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Versi dokumen       | 1.0.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Versi produk        | 0.0.1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Status              | Target Specification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Bahasa              | Indonesia                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Terakhir diperbarui | 2026-12-11                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Dokumen terkait     | [PRD.md](./PRD.md), [DESIGN.md](./DESIGN.md), [DEVELOPMENT.md](./DEVELOPMENT.md), [COMPONENTS.md](./COMPONENTS.md), [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md), [phase-2-design-system.md](./specifications/phase-2-design-system.md), [phase-3-application-shell.md](./specifications/phase-3-application-shell.md), [phase-4-core-infrastructure.md](./specifications/phase-4-core-infrastructure.md), [phase-5-mock-auth-configuration.md](./specifications/phase-5-mock-auth-configuration.md), [phase-6-dashboard-system.md](./specifications/phase-6-dashboard-system.md), [phase-7-core-modules.md](./specifications/phase-7-core-modules.md), [phase-8-advanced-modules.md](./specifications/phase-8-advanced-modules.md) |

Dokumen ini adalah sumber kebenaran untuk keputusan teknis: stack, struktur folder, layer, route, data, state, autentikasi, registry, theme, keamanan, testing, dan environment.

Status task dan phase tidak ditulis di sini. Status dependency ada di §3; status implementasi lengkap ada di [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).

## Daftar Isi

1. Architecture Overview
2. High-Level Architecture
3. Technology Stack & Status
4. Project Directory Structure
5. Feature Module Architecture
6. Routing Architecture
7. Data Architecture
8. Backend Abstraction & Integration
9. State Management Architecture
10. Authentication & Authorization Architecture
11. Configuration-Driven Architecture
12. Theme & Design System Architecture
13. Cross-Cutting Concerns
14. Validation Architecture
15. Security Architecture
16. Testing Architecture
17. Performance Architecture
18. Environment Configuration
19. Coding Standards & Dependency Rules
20. Architecture Boundaries
21. Implementation Workflow
22. Architecture Acceptance Criteria
23. Instructions for AI Coding Agents
24. Final Architecture Principles

---

## 1. Architecture Overview

### 1.1. Tujuan

Dokumen ini menjadi pedoman bagi frontend developer, software architect, AI coding agent, kontributor, dan developer yang memakai template ini.

Seluruh implementasi harus mengikuti batas arsitektur di sini. Jika implementasi perlu menyimpang, jelaskan alasan dan dampaknya, lalu perbarui dokumen.

### 1.2. Keputusan Arsitektur

| Aspek                 | Keputusan                                |
| --------------------- | ---------------------------------------- |
| Architecture pattern  | Modular monolith                         |
| Application structure | Feature-centric, root-level              |
| Source folder         | Tidak memakai `src/`                     |
| Framework             | Next.js 16 App Router                    |
| Language              | TypeScript strict                        |
| Package manager       | Bun                                      |
| Styling               | Tailwind CSS 4, CSS-first                |
| UI foundation         | shadcn/ui 4 di atas Base UI              |
| Data access           | Repository Pattern                       |
| Business logic        | Service Layer                            |
| Initial data source   | Mock repositories                        |
| Backend integration   | Backend agnostic                         |
| Global UI state       | Zustand (installed)                      |
| Local component state | React state                              |
| Server data state     | Repository + service                     |
| Forms                 | React Hook Form + Zod (installed)        |
| Authentication        | Mock authentication                      |
| Authorization         | Mock role & permission                   |
| Module registration   | Configuration-driven registry            |
| Dashboard presets     | Configuration-driven, preview selector   |
| Testing               | Vitest installed; RTL/Playwright planned |

### 1.3. Prinsip

1. Separation of concerns.
2. High cohesion, low coupling.
3. Explicit dependencies.
4. Type safety.
5. Reusability.
6. Testability.
7. Backend independence.
8. Configuration-driven extensibility.
9. Progressive complexity.
10. Accessibility by default.

Jangan membangun abstraksi yang tidak memiliki kebutuhan nyata.

---

## 2. High-Level Architecture

### 2.1. Modular Monolith

Seluruh aplikasi berada dalam satu Next.js project. Setiap domain fitur memiliki batas tanggung jawab yang jelas.

Modul aplikasi:

- Dashboard.
- Analytics.
- Users.
- Roles & Permissions.
- Reports.
- Files.
- Billing & Subscription.
- Audit Logs.
- Support Center.
- Notifications.
- Settings.
- Profile.
- Auth.

Setiap modul mengelola UI, hooks, domain types, service, repository contract, schema, dan konfigurasi domainnya.

Modul tidak boleh mengimpor file internal modul lain.

### 2.2. Logical Layers

```text
┌──────────────────────────────────────────────┐
│                 PRESENTATION                 │
│ App Router pages, layouts, feature components│
│ Shared UI components, theme components       │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│                 APPLICATION                  │
│ Feature hooks, feature services, workflows   │
│ Data transformation, application errors      │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│                   DOMAIN                     │
│ Entities, types, business rules              │
│ Repository contracts, schemas                │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│               INFRASTRUCTURE                 │
│ Mock repositories, API repositories          │
│ Mock store, HTTP client, storage adapters    │
└──────────────────────────────────────────────┘
```

Diagram menggambarkan tanggung jawab logis, bukan keharusan semua kode berjalan di server.

### 2.3. Dependency Direction

```text
Presentation
     │
     ▼
Application
     │
     ▼
Domain contracts
     ▲
     │
Infrastructure
```

Aturan:

- Presentation tidak mengakses mock data atau endpoint API secara langsung.
- Application memakai domain contracts.
- Domain tidak bergantung pada Next.js, React, atau library UI.
- Infrastructure mengimplementasikan repository contracts.
- Feature tidak mengimpor implementasi internal feature lain.
- `lib/` tidak bergantung pada feature.
- `components/` tidak berisi business logic domain.
- Implementasi konkret dipilih melalui `composition/`.

---

## 3. Technology Stack & Status

Status dependency adalah bagian dari arsitektur. Jangan mengklaim library belum terpasang sebagai bagian dari implementasi saat ini.

### 3.1. Installed

| Package                       | Versi   | Peran                                 |
| ----------------------------- | ------- | ------------------------------------- |
| `next`                        | 16.4.6  | Framework, routing, rendering         |
| `react`, `react-dom`          | 19.3.1  | UI runtime                            |
| `typescript`                  | ^5      | Type safety                           |
| `tailwindcss`                 | ^4      | Styling                               |
| `@tailwindcss/postcss`        | ^4      | Tailwind PostCSS plugin               |
| `shadcn`                      | ^4.24.1 | shadcn CLI dan komponen               |
| `@base-ui/react`              | ^1.9.0  | Primitive UI di balik komponen shadcn |
| `class-variance-authority`    | ^0.7.1  | Variant API                           |
| `cn`                          | ^0.5.2  | Class merge utility                   |
| `lucide-react`                | ^1.89.0 | Icon                                  |
| `next-themes`                 | ^0.4.6  | Theme mode dan persistence            |
| `zustand`                     | ^5.1.0  | Global UI state                       |
| `sonner`                      | ^2.0.8  | Toast notification                    |
| `cmdk`                        | ^1.1.1  | Command palette primitive             |
| `zod`                         | ^4.6.7  | Runtime validation dan schema         |
| `server-only`                 | ^0.0.1  | Guard module server-only              |
| `tw-animate-css`              | ^1.4.0  | Animasi dasar shadcn                  |
| `recharts`                    | ^3.11.3 | Dashboard chart                       |
| `react-is`                    | 19.3.1  | Recharts React 19 peer dependency     |
| `react-hook-form`             | 7.93.0  | Form state                            |
| `@hookform/resolvers`         | 7.0.13  | Integrasi RHF + Zod 4                 |
| `@tanstack/react-table`       | 9.3.1   | Headless data table                   |
| `eslint`                      | ^10     | Linting                               |
| `eslint-config-next`          | 16.4.6  | Aturan Next.js                        |
| `prettier`                    | ^3.10.1 | Formatting                            |
| `prettier-plugin-tailwindcss` | ^0.8.1  | Urutan class Tailwind                 |
| `vitest`                      | ^5.1.2  | Unit dan integration test             |

### 3.2. Planned

Library berikut adalah target arsitektur. Pasang saat phase yang membutuhkan, lalu perbarui tabel ini.

| Package                       | Peran            | Phase |
| ----------------------------- | ---------------- | ----- |
| `motion`                      | Animasi kompleks | 10    |
| `@testing-library/react`      | Component test   | 11    |
| `@testing-library/user-event` | Interaction test | 11    |
| `@testing-library/jest-dom`   | DOM assertion    | 11    |
| `jsdom`                       | DOM environment  | 11    |
| `@playwright/test`            | E2E test         | 11    |

### 3.3. Optional / Future

| Package                   | Kapan dipakai                                                       |
| ------------------------- | ------------------------------------------------------------------- |
| `msw`                     | Hanya jika API mocking dibutuhkan sebelum backend tersedia          |
| `@tanstack/react-query`   | Hanya jika server-state orchestration menjadi kompleks              |
| `@tanstack/react-virtual` | Hanya jika dataset table sangat besar dan virtualization dibutuhkan |

Jangan menambahkan dependency yang tumpang tindih tanpa alasan.

### 3.4. Next.js 16 Notes

- Turbopack adalah default untuk `next dev` dan `next build`. Tidak perlu flag `--turbopack`.
- `proxy.ts` menggantikan `middleware.ts`. Gunakan hanya jika redirect server-side diperlukan.
- `params` dan `searchParams` di Server Components adalah `Promise`; akses dengan `await`.
- `next lint` sudah tidak dipakai. Gunakan ESLint CLI.
- Node.js minimum 20.9.0.
- React 19 dipakai.
- Baca dokumentasi versi yang terpasang di `node_modules/next/dist/docs/` sebelum menulis kode Next.js.

### 3.5. Rendering Strategy

Server Components adalah default.

Gunakan Server Components untuk:

- Page composition.
- Static content.
- Layout composition.
- Metadata.
- Data loading yang memang dilakukan di server.

Gunakan Client Components hanya untuk:

- React state.
- Zustand.
- Browser APIs.
- Theme interaction.
- Sidebar interaction.
- Command palette.
- Dialog, dropdown, dan popover interaktif.
- Chart interaktif.
- Form interaktif.
- Client-side filtering.

Aturan:

- Tambahkan `"use client"` hanya pada batas komponen yang membutuhkan interaktivitas.
- Jangan mengakses `window`, `document`, atau `localStorage` saat module initialization.
- Hindari hydration mismatch.
- Gunakan dynamic import hanya jika memberi manfaat nyata.

---

## 4. Project Directory Structure

### 4.1. Canonical Structure

```text
universal-admin-dashboard/
│
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   ├── reset-password/page.tsx
│   │   ├── verify-email/page.tsx
│   │   ├── two-factor/page.tsx
│   │   ├── session-expired/page.tsx
│   │   ├── unauthorized/page.tsx
│   │   ├── access-denied/page.tsx
│   │   └── layout.tsx
│   │
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx
│   │   ├── analytics/page.tsx
│   │   ├── users/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── roles/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── reports/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── files/page.tsx
│   │   ├── billing/page.tsx
│   │   ├── audit-logs/page.tsx
│   │   ├── support/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── notifications/page.tsx
│   │   ├── settings/
│   │   │   ├── page.tsx
│   │   │   ├── general/page.tsx
│   │   │   ├── appearance/page.tsx
│   │   │   ├── security/page.tsx
│   │   │   ├── notifications/page.tsx
│   │   │   └── profile/page.tsx
│   │   └── layout.tsx
│   │
│   ├── api/health/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx
│   ├── not-found.tsx
│   ├── error.tsx
│   └── global-error.tsx
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── navigation/
│   ├── data-display/
│   ├── feedback/
│   ├── overlays/
│   └── theme/
│
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── users/
│   ├── roles/
│   ├── profile/
│   ├── settings/
│   ├── notifications/
│   ├── analytics/
│   ├── reports/
│   ├── files/
│   ├── billing/
│   ├── audit-logs/
│   └── support/
│
├── hooks/
├── lib/
│   ├── config/
│   ├── constants/
│   ├── types/
│   ├── utils.ts
│   └── validators/
│
├── stores/
│
├── infrastructure/
│   ├── repositories/
│   │   ├── mock/
│   │   └── api/
│   ├── auth/
│   │   └── local-storage-auth-session.ts
│   ├── mock/
│   │   ├── accounts/
│   │   ├── datasets/
│   │   ├── fixtures/
│   │   ├── reset/
│   │   └── store/
│   ├── http/
│   └── storage/
│
├── composition/
│   ├── app.config.ts
│   ├── auth.ts
│   ├── dashboard.ts
│   ├── container.ts
│   ├── providers.tsx
│   ├── registries/
│   │   ├── module.registry.ts
│   │   ├── navigation.registry.ts
│   │   └── widget.registry.ts
│   └── presets/
│
├── public/
│   ├── images/
│   ├── icons/
│   └── fonts/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── fixtures/
│   └── utils/
│
├── docs/
│   ├── PRD.md
│   ├── DESIGN.md
│   ├── ARCHITECTURE.md
│   ├── DEVELOPMENT.md
│   ├── COMPONENTS.md
│   ├── IMPLEMENTATION_PLAN.md
│   └── specifications/
│       ├── phase-2-design-system.md
│       ├── phase-3-application-shell.md
│       ├── phase-4-core-infrastructure.md
│       ├── phase-5-mock-auth-configuration.md
│       ├── phase-6-dashboard-system.md
│       ├── phase-7-core-modules.md
│       └── phase-8-advanced-modules.md
│
├── .env.example
├── .gitignore
├── AGENTS.md
├── README.md
├── bun.lock
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

Catatan:

- `app/page.tsx` mengarahkan `/` ke `/dashboard`.
- Preview design system berada di `/design-system` dan tidak memakai app shell.
- Phase 3 membuat top-level placeholder; Phase 7 mengganti route core users, roles, notifications, dan settings.
- Phase 8 mengganti route analytics, reports, files, billing, audit logs, dan support serta menambahkan `/support/new`.
- `app/(dashboard)/settings/page.tsx` mengarahkan ke `/settings/general`.
- `components/theme/theme-provider.tsx` sudah berada di lokasi final.
- Folder yang belum dibutuhkan tidak perlu dibuat kosong.

### 4.2. Tanggung Jawab Folder

| Folder            | Tanggung jawab                                                       |
| ----------------- | -------------------------------------------------------------------- |
| `app/`            | Routing, layout, page composition, route handlers                    |
| `components/`     | Komponen shared lintas fitur                                         |
| `features/`       | Domain fitur: UI, hooks, service, repository contract, schema, types |
| `hooks/`          | Hook shared lintas fitur                                             |
| `lib/`            | Config, constants, types, validators, utility shared                 |
| `stores/`         | Global UI state Zustand                                              |
| `infrastructure/` | Implementasi repository, mock store, HTTP, storage                   |
| `composition/`    | Composition root, provider, registry, preset                         |
| `tests/`          | Unit, integration, E2E, fixture, test utility                        |
| `docs/`           | Dokumentasi produk dan teknis                                        |

### 4.3. Aturan Folder

- `app/` tidak berisi business logic.
- `app/` hanya menghubungkan route dengan feature component.
- `components/` hanya untuk komponen yang benar-benar shared.
- `features/` tidak boleh diimpor melalui path internal dari feature lain.
- `lib/` tidak boleh mengimpor feature.
- `infrastructure/` mengimplementasikan contract dari feature.
- `composition/` adalah satu-satunya tempat yang boleh memilih implementasi konkret.
- Jangan membuat folder kosong hanya untuk memenuhi struktur.

---

## 5. Feature Module Architecture

### 5.1. Standard Feature Structure

```text
features/users/
├── components/
│   ├── user-table.tsx
│   ├── user-form.tsx
│   ├── user-detail.tsx
│   └── user-status-badge.tsx
├── hooks/
│   └── use-users.ts
├── services/
│   └── user.service.ts
├── repositories/
│   └── user.repository.ts
├── schemas/
│   └── user.schema.ts
├── types/
│   └── user.types.ts
├── config/
│   └── user.config.ts
├── constants/
│   └── user.constants.ts
├── utils/
│   └── user.utils.ts
└── index.ts
```

Tidak semua folder wajib ada. Buat hanya yang dibutuhkan.

### 5.2. Responsibilities

| Layer           | Tanggung jawab                                    |
| --------------- | ------------------------------------------------- |
| `components/`   | Presentasi UI domain                              |
| `hooks/`        | Menghubungkan UI dengan service/application logic |
| `services/`     | Business workflow domain                          |
| `repositories/` | Contract akses data                               |
| `schemas/`      | Validasi input dan form                           |
| `types/`        | Domain types                                      |
| `config/`       | Konfigurasi fitur                                 |
| `constants/`    | Konstanta fitur                                   |
| `utils/`        | Helper khusus fitur                               |
| `index.ts`      | Public API fitur                                  |

### 5.3. Feature Isolation

- Feature mengekspos public API melalui `index.ts`.
- Feature lain tidak boleh mengimpor file internal feature.
- Feature boleh memakai `components/`, `lib/`, dan `hooks/` shared.
- Business logic tidak boleh berada di komponen presentational.
- Repository implementation tidak boleh berada di presentation layer.

Benar:

```ts
import { UserManagement } from "@/features/users"
```

Salah:

```ts
import { UserTable } from "@/features/users/components/user-table"
```

Jika komponen dibutuhkan lintas fitur, evaluasi apakah layak menjadi shared component.

### 5.4. Dependency Rules

```text
Feature A ──────┐
                │
Feature B ──────┼──────> Shared (components, lib, hooks)
                │
Feature C ──────┘

Feature A -X-> Feature B internal files
```

Komunikasi lintas fitur memakai public contract, application service, atau event interface yang jelas.

Jangan membuat circular dependency.

---

## 6. Routing Architecture

### 6.1. Route Groups

```text
app/
├── (auth)/
│   ├── login/
│   ├── register/
│   ├── forgot-password/
│   ├── reset-password/
│   ├── verify-email/
│   ├── two-factor/
│   ├── session-expired/
│   ├── unauthorized/
│   ├── access-denied/
│   └── layout.tsx
│
└── (dashboard)/
    ├── dashboard/
    ├── analytics/
    ├── users/
    ├── roles/
    ├── reports/
    ├── files/
    ├── billing/
    ├── audit-logs/
    ├── support/
    ├── notifications/
    ├── settings/
    └── layout.tsx
```

Route group tidak mengubah URL.

### 6.2. Canonical Route Map

| Route                     | Halaman                         | Layout    |
| ------------------------- | ------------------------------- | --------- |
| `/`                       | Redirect ke `/dashboard`        | Root      |
| `/design-system`          | Design system preview           | Root      |
| `/login`                  | Login                           | Auth      |
| `/register`               | Register                        | Auth      |
| `/forgot-password`        | Forgot password                 | Auth      |
| `/reset-password`         | Reset password                  | Auth      |
| `/verify-email`           | Email verification              | Auth      |
| `/two-factor`             | Two-factor authentication       | Auth      |
| `/session-expired`        | Session expired                 | Auth      |
| `/unauthorized`           | Unauthorized (401)              | Auth      |
| `/access-denied`          | Access denied (403)             | Auth      |
| `/dashboard`              | Overview                        | Dashboard |
| `/analytics`              | Analytics                       | Dashboard |
| `/users`                  | User listing                    | Dashboard |
| `/users/new`              | Create user                     | Dashboard |
| `/users/[id]`             | User detail/edit                | Dashboard |
| `/roles`                  | Role listing                    | Dashboard |
| `/roles/new`              | Create custom role              | Dashboard |
| `/roles/[id]`             | Role detail/permission matrix   | Dashboard |
| `/reports`                | Report listing                  | Dashboard |
| `/reports/[id]`           | Report detail                   | Dashboard |
| `/files`                  | File management                 | Dashboard |
| `/billing`                | Billing & subscription          | Dashboard |
| `/audit-logs`             | Audit logs                      | Dashboard |
| `/support`                | Support center                  | Dashboard |
| `/support/new`            | Create support ticket           | Dashboard |
| `/support/[id]`           | Ticket detail                   | Dashboard |
| `/notifications`          | Notification center             | Dashboard |
| `/settings`               | Redirect ke `/settings/general` | Dashboard |
| `/settings/general`       | General settings                | Dashboard |
| `/settings/appearance`    | Appearance settings             | Dashboard |
| `/settings/security`      | Security settings               | Dashboard |
| `/settings/notifications` | Notification settings           | Dashboard |
| `/settings/profile`       | Profile settings                | Dashboard |

Keputusan route:

- Phase 3 mengimplementasikan top-level route dan placeholder; Phase 7 mengisi route core.
- Phase 5 mengaktifkan auth guard dan module permission guard pada route dashboard.
- Phase 7 menambahkan `/roles/new` dan `PermissionRouteGuard` untuk aksi create.
- Modul memakai top-level route, bukan `/dashboard/users`.
- Tidak ada `/subscriptions`; subscription menjadi tab di `/billing`.
- Tidak ada `/permissions`; permission menjadi bagian modul `roles`.
- Tidak ada `/data-management`; advanced data table adalah capability, bukan modul.
- Tidak ada `/profile`; profil berada di `/settings/profile`.
- `/unauthorized` untuk belum login atau sesi tidak valid.
- `/access-denied` untuk pengguna login tanpa permission.

### 6.3. Page Composition

Page harus tipis.

```tsx
import { UserManagement } from "@/features/users"

export default function UsersPage() {
  return <UserManagement />
}
```

Page tidak boleh berisi:

- Mock data besar.
- Business rules.
- Repository implementation.
- Filtering dan transformation kompleks.

### 6.4. Route Configuration

Metadata navigasi tidak ditulis ulang di banyak komponen. Gunakan registry.

Satu sumber konfigurasi mengatur:

- Path.
- Label.
- Icon identifier.
- Navigation group.
- Required permission.
- Visibility.
- Feature identifier.

Registry tidak menggantikan file-based routing Next.js. Registry hanya mengatur metadata dan behavior navigasi.

### 6.5. Route Protection

Untuk mock authentication:

- Route dashboard memerlukan mock authenticated state.
- Session authenticated yang membuka halaman form auth diarahkan ke safe `next` atau `/dashboard`.
- Route dashboard dengan permission kurang diarahkan ke `/access-denied`.
- `/session-expired` dan `/unauthorized` menangani session expired dan invalid.
- Redirect behavior diuji melalui unit test dan browser QA.

Penting:

**Route protection client-side hanya simulasi UI. Bukan security boundary.**

Jika redirect server-side diperlukan, gunakan `proxy.ts` Next 16. Validasi akses data dan authorization tetap harus dilakukan di server saat backend diintegrasikan.

### 6.6. Next.js 16 Routing Notes

- `params` dan `searchParams` adalah `Promise` di Server Components.
- Gunakan `await params` dan `await searchParams`.
- Gunakan `proxy.ts` untuk request proxy, bukan `middleware.ts`.
- `next lint` tidak tersedia; gunakan ESLint CLI.
- Turbopack aktif secara default.

---

## 7. Data Architecture

### 7.1. Repository Pattern

Seluruh akses data memakai Repository Pattern.

Tujuan:

- Memisahkan UI dari data source.
- Menghindari ketergantungan pada mock data.
- Memudahkan penggantian mock menjadi API.
- Menjaga kontrak data tetap konsisten.
- Memudahkan testing.

Data flow:

```text
Page
 │
 ▼
Feature Component
 │
 ▼
Feature Hook
 │
 ▼
Service Layer
 │
 ▼
Repository Interface
 │
 ├── Mock Repository
 │
 └── API Repository
```

### 7.2. Repository Contract

Repository interface berada di domain feature.

```ts
export interface PaginationParams {
  page: number
  pageSize: number
}

export interface SortParams {
  id: string
  desc: boolean
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export type UserStatus = "active" | "inactive" | "invited" | "suspended"

export interface User {
  id: string
  name: string
  email: string
  roleId: string
  status: UserStatus
  avatar?: string
  createdAt: string
  updatedAt: string
}

export interface UserFilters {
  search?: string
  roleId?: string[]
  status?: UserStatus[]
}

export interface CreateUserInput {
  name: string
  email: string
  roleId: string
  status?: UserStatus
}

export type UpdateUserInput = Partial<CreateUserInput>

export interface UserRepository {
  findAll(
    filters: UserFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<User>>

  findById(id: string): Promise<User | null>

  create(payload: CreateUserInput): Promise<User>

  update(id: string, payload: UpdateUserInput): Promise<User>

  delete(id: string): Promise<void>
}
```

Contract harus jelas untuk input, output, pagination, filtering, sorting, dan error behavior.

Jangan mengembalikan bentuk data yang berbeda antarimplementasi.

### 7.3. Repository Implementations

```text
infrastructure/
└── repositories/
    ├── mock/
    │   ├── user.mock-repository.ts
    │   ├── role.mock-repository.ts
    │   └── analytics.mock-repository.ts
    │
    └── api/
        ├── user.api-repository.ts
        ├── role.api-repository.ts
        └── analytics.api-repository.ts
```

API repository dibuat saat integrasi backend dibutuhkan. Jangan membuat file kosong hanya untuk memenuhi struktur.

### 7.4. Mock Data

Mock data dikelola terpusat.

```text
infrastructure/
├── mock/
│   ├── datasets/
│   │   ├── shared.ts
│   │   ├── users.mock.ts
│   │   ├── roles.mock.ts
│   │   ├── notifications.mock.ts
│   │   ├── audit-logs.mock.ts
│   │   ├── files.mock.ts
│   │   ├── support.mock.ts
│   │   ├── reports.mock.ts
│   │   └── billing.mock.ts
│   ├── fixtures/
│   │   └── index.ts
│   ├── persistence/
│   │   ├── local-storage-persistence.ts
│   │   ├── noop-persistence.ts
│   │   ├── persistence.types.ts
│   │   └── snapshot.schema.ts
│   ├── reset/
│   │   └── reset-mock-data.ts
│   └── store/
│       ├── mock-database.ts
│       ├── mock-database.types.ts
│       ├── next-id.ts
│       └── referential-integrity.ts
└── repositories/
    └── mock/
        ├── user.mock-repository.ts
        ├── role.mock-repository.ts
        ├── notification.mock-repository.ts
        ├── audit-log.mock-repository.ts
        ├── file.mock-repository.ts
        ├── support.mock-repository.ts
        ├── report.mock-repository.ts
        └── billing.mock-repository.ts
```

Phase 8 menambahkan:

- Collections `files`, `supportTickets`, dan `supportMessages` ke snapshot.
- Report, billing, analytics, dan folder tree sebagai fixture read-only.
- Analytics membaca fixture Dashboard yang sama lewat `DashboardService`.
- Files dan support adalah satu-satunya advanced module yang menulis ke MockDatabase.
- Mutation file/support menulis audit log best-effort tanpa actor notification.

Aturan:

- Data realistis.
- TypeScript types.
- Deterministic.
- ID stabil.
- Relasi antar-data konsisten.
- Tidak ada mock data di JSX.
- Fixture tersedia untuk testing.
- Data konsisten antarhalaman.
- Reset mechanism tersedia.

Persistence awal:

- In-memory store untuk sesi demo.
- Adapter localStorage opsional untuk mempertahankan perubahan antar-reload.
- `NEXT_PUBLIC_MOCK_PERSISTENCE="memory"` adalah default.
- Snapshot mock memakai key `uad-mock-v1` dan validasi Zod.
- Perubahan dapat hilang jika runtime restart.
- In-memory bukan database permanen.
- Jangan menyimpan credential sensitif.

### 7.4.1. Table Query Modes

DataTable mendukung dua mode:

| Mode   | Search/filter | Sort           | Pagination     | Contoh         |
| ------ | ------------- | -------------- | -------------- | -------------- |
| Server | Service       | Repository     | Repository     | Users, Support |
| Client | Module hook   | TanStack Table | TanStack Table | Reports        |

Aturan:

- Server mode memakai `manualPagination` dan `manualSorting`.
- Client mode memakai `createSortedRowModel` dan `createPaginatedRowModel`.
- Reports mengontrol sorting di hook agar export memakai urutan yang sama.
- Layout kolom (visibility, order, sizing) adalah presentational state dan disimpan di localStorage per tabel.
- Search, filter, sort, dan page tidak disinkronkan ke URL.

### 7.4.2. CSV Export & Import

Export:

- `DataTableExportButton` memakai `toCsv` dan `downloadCsv` Phase 8.
- Sumber baris adalah seluruh hasil filter aktif, bukan halaman aktif.
- Server mode memakai `fetchAllPages` (100 baris per halaman, maksimum 1000 baris).
- Hanya kolom visible dengan `meta.exportValue` yang diekspor.
- Batas 1000 baris menghasilkan error, bukan truncation diam-diam.

Import users:

- CSV diparse tanpa dependency baru.
- Header `name,email,role,status`; role menerima nama atau key.
- Maksimum 50 baris dan 1 MB.
- Baris valid dibuat berurutan lewat `UserService.create`.
- Baris invalid dilaporkan dan tidak menghalangi baris valid.
- Setiap create menulis audit log dan actor notification.
- Import tidak menambah collection atau schema MockDatabase.

### 7.5. Service Layer

Service menangani workflow dan business rules.

```ts
export class UserService {
  constructor(private readonly repository: UserRepository) {}

  async getUsers(
    filters: UserFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ) {
    return this.repository.findAll(filters, pagination, sort)
  }

  async createUser(input: CreateUserInput) {
    return this.repository.create(input)
  }
}
```

Service tidak boleh:

- Mengandung JSX.
- Bergantung pada komponen UI.
- Mengakses browser API langsung.
- Mengelola visual state.

Phase 7 menambahkan mutation context dan side effect best-effort:

- `UserService` dan `RoleService` menerima `{ actorId }` opsional.
- Mutation utama sukses lebih dulu, lalu audit log dan actor receipt notification ditulis best-effort.
- Tanpa `actorId`, tidak ada side effect agar test Phase 4 tetap deterministik.
- `ProfileService` memakai `UserService.update` tanpa actor; profile bukan audit CRUD user.
- `SettingsService` menulis audit `settings.updated` tanpa notification.

### 7.6. Error Handling

```ts
export type AppErrorCode =
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NETWORK_ERROR"
  | "STORAGE_ERROR"
  | "CONFIG_ERROR"
  | "UNKNOWN"

export class AppError extends Error {
  readonly code: AppErrorCode
  readonly details?: unknown
}
```

Aturan:

- Gunakan error type konsisten.
- `unknown` untuk data eksternal; lakukan narrowing sebelum dipakai.
- Jangan menampilkan stack trace atau detail internal ke pengguna.
- Error yang dapat dipulihkan harus memiliki aksi retry atau petunjuk.

---

## 8. Backend Abstraction & Integration

### 8.1. Prinsip Backend Agnostic

Template tidak boleh terikat pada backend tertentu.

Harus dapat terintegrasi dengan:

- Laravel.
- NestJS.
- Express.
- Next.js backend.
- REST API.
- GraphQL.
- Layanan lain.

UI tidak mengetahui implementasi backend.

### 8.2. Data Source Selection

Implementasi dipilih melalui composition root, bukan di feature.

```ts
export type DataSource = "mock" | "api"
```

Untuk development dan demo:

```env
DATA_SOURCE="mock"
```

Ketentuan:

- `DATA_SOURCE` adalah konfigurasi server-side.
- Jangan memakai `NEXT_PUBLIC_DATA_SOURCE`.
- Jangan membaca `process.env` langsung di setiap feature.
- Browser tidak memilih implementasi data source.
- API repository dipilih hanya saat integrasi backend aktif.

### 8.3. Composition Root

```ts
export function createUserService(repository: UserRepository) {
  return new UserService(repository)
}
```

Ketentuan:

- Repository interface berada di feature.
- Infrastructure menyediakan implementasi.
- Composition root memilih implementasi.
- UI menerima service atau memakai feature hook yang sudah terhubung.
- Dependency dapat diganti untuk testing.
- Jangan membuat DI container yang terlalu kompleks.

### 8.4. API Adapter

Saat backend diintegrasikan, API adapter menangani:

- HTTP request.
- Header.
- Authentication token.
- Response parsing.
- Error mapping.
- Timeout.
- Network failure.

Jangan menempatkan `fetch` langsung di komponen UI.

```text
infrastructure/http/
├── api-client.ts
├── api-error.ts
└── response-handler.ts
```

### 8.5. Integration Rules

1. Pertahankan repository contract jika memungkinkan.
2. Implementasikan API repository.
3. Sesuaikan response backend melalui adapter/mapper.
4. Jangan memaksa bentuk response backend menjadi bentuk UI.
5. Tangani pagination dan filtering sesuai kemampuan backend.
6. Tangani authentication dan authorization di server.
7. Jangan mengekspos secret ke client.

---

## 9. State Management Architecture

### 9.1. State Categories

| State             | Pengelolaan                              |
| ----------------- | ---------------------------------------- |
| Local UI state    | React `useState` / `useReducer`          |
| Global UI state   | Zustand                                  |
| Form state        | React Hook Form + Zod                    |
| URL state         | Next.js search params                    |
| Theme state       | `next-themes` + centralized theme config |
| Server data       | Repository + service                     |
| Mock auth session | Mock auth service                        |

Jangan memakai Zustand untuk seluruh data aplikasi.

### 9.2. Zustand Responsibilities

Zustand hanya untuk global UI state:

- Sidebar drawer mobile.
- Command palette.
- Global interaction state.

```text
stores/
├── sidebar.store.ts
└── command-palette.store.ts
```

Gunakan store terpisah berdasarkan tanggung jawab. Hindari satu store raksasa.

Catatan Phase 3:

- `sidebar.store.ts` hanya menyimpan `mobileOpen`; variant sidebar tetap di `AppearanceConfig`.
- `command-palette.store.ts` hanya menyimpan `open`.
- Overlay store tidak dibuat; dropdown dan menu topbar memakai state internal Base UI.
- Store tidak dipersist ke localStorage.

### 9.3. Local State

Gunakan React state untuk:

- Modal lokal.
- Tab aktif.
- Dropdown lokal.
- Input sementara.
- Expand/collapse komponen.
- Interaksi UI sementara.

Jika state hanya dipakai satu komponen atau subtree, jangan pindahkan ke global store.

### 9.4. Form State

Gunakan:

- React Hook Form.
- Zod.
- Typed input dan output.

```ts
import { z } from "zod"

export const userSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  role: z.string().min(1),
})

export type UserFormValues = z.infer<typeof userSchema>
```

Sesuaikan syntax dengan versi Zod yang terpasang.

### 9.5. URL State

State yang perlu dibagikan melalui URL disimpan di search params:

- Search query.
- Pagination.
- Sorting.
- Filter.
- Date range.
- Selected tab jika perlu deep linking.

Keuntungan: dapat dibagikan, bertahan saat reload, mendukung browser navigation, dan mudah diuji.

### 9.6. Server Data State

Repository dan service adalah sumber akses data.

TanStack Query adalah opsional. Jika ditambahkan:

- Query key konsisten.
- Cache invalidation jelas.
- Mutation memiliki error handling.
- Repository tetap menjadi data access boundary.
- Jangan menduplikasi server data di Zustand.

TanStack Query bukan kebutuhan implementasi awal.

---

## 10. Authentication & Authorization Architecture

### 10.1. Mock Authentication

Mock authentication mensimulasikan:

- Login.
- Logout.
- Session state.
- Current user.
- Role.
- Permission.
- Protected navigation.
- Unauthorized UI state.

Mock authentication bukan sistem keamanan produksi.

### 10.2. Auth Feature Structure

```text
features/auth/
├── components/
├── hooks/
├── providers/
│   └── auth-provider.tsx
├── repositories/
│   ├── auth.repository.ts
│   └── auth-session.store.ts
├── schemas/
│   ├── auth.schema.ts
│   └── auth-session.schema.ts
├── services/
│   └── auth.service.ts
├── types/
│   └── auth.types.ts
└── utils/
    ├── authorized-navigation.ts
    ├── guard-decisions.ts
    ├── permissions.ts
    └── safe-next.ts
```

Runtime memakai `AuthProvider` di root layout. `AuthService` dibuat oleh `composition/auth.ts` dan tidak masuk `AppContainer`.

### 10.3. Auth Contract

```ts
export type AuthStatus =
  "loading" | "authenticated" | "anonymous" | "expired" | "invalid"

export interface AuthUser {
  id: string
  name: string
  email: string
  avatar?: string
  roles: RoleKey[]
  roleLabel: string
  permissions: Permission[]
}

export interface AuthSession {
  version: 1
  user: AuthUser
  issuedAt: string
  expiresAt: string
}

export interface AuthRepository {
  login(email: string, password: string): Promise<AuthUser>
}

export interface AuthSessionStore {
  load(): AuthSessionLoadResult
  save(session: AuthSession): void
  clear(): void
}
```

`AuthSessionLoadResult` membedakan `valid`, `empty`, dan `invalid` agar sesi rusak dapat diarahkan ke `/unauthorized`.

Phase 7 menambahkan:

```ts
class AuthService {
  updateSessionUser(user: AuthUser): AuthSession
}
```

`AuthProvider.updateUser` memanggil method ini setelah profile edit. Session baru mempertahankan `issuedAt` dan `expiresAt`, mengganti user, lalu menyimpan session. Tanpa session aktif, method melempar `UNAUTHORIZED`.

Implementasi mock memakai akun demo. Jangan memakai credential produksi.

### 10.4. Mock Session

Ketentuan implementasi:

- Key localStorage `uad-auth-session-v1`.
- Umur session 8 jam fixed, tanpa refresh token.
- Payload divalidasi Zod strict saat restore.
- Session invalid dihapus lalu menghasilkan status `invalid`.
- Session expired dihapus lalu menghasilkan status `expired`.
- Restore berjalan saat mount dan saat event `storage` diterima.
- Session lintas tab disinkronkan lewat event `storage`.
- Password tidak masuk `AuthUser`, `AuthSession`, atau localStorage.
- Save failure menghasilkan `AppError` `STORAGE_ERROR`.
- Local storage bukan tempat credential aman. Mock session hanya untuk demo.

### 10.5. Roles & Permissions

Gunakan permission-based authorization.

Katalog berisi 25 permission. `settings.read` mengatur akses halaman Settings, `settings.update` mengatur aksi perubahan. `support.create` dan `support.update` mengatur ticket creation, reply, dan status change.

```ts
export type RoleKey =
  "super_admin" | "admin" | "manager" | "staff" | "viewer" | "auditor"

export interface Role {
  id: string
  key: RoleKey
  name: string
  description: string
  permissions: Permission[]
  createdAt: string
  updatedAt: string
}
```

Semua role memiliki `settings.read`. Role memiliki beberapa permission.

```text
Role
  │
  ▼
Permission set
  │
  ▼
UI visibility
```

### 10.6. Permission Helpers

```ts
can(user, permission)
hasRole(user, role)
hasAnyRole(user, roles)
hasAllPermissions(user, permissions)
```

`usePermissions()` membungkus helper dengan user aktif. `PermissionGate` memakai helper yang sama.

Dipakai untuk:

- Navigation visibility.
- Action button visibility.
- Menu visibility.
- Page-level UI states.

Permission check di frontend hanya mengatur tampilan. Backend tetap harus melakukan authorization enforcement.

### 10.7. Demo Accounts

| User             | Email               | Role          | User fixture |
| ---------------- | ------------------- | ------------- | ------------ |
| Alex Super Admin | `alex@example.com`  | `super_admin` | `usr_0001`   |
| Adam Admin       | `adam@example.com`  | `admin`       | `usr_0002`   |
| Sarah Manager    | `sarah@example.com` | `manager`     | `usr_0003`   |
| John Staff       | `john@example.com`  | `staff`       | `usr_0004`   |
| Guest Viewer     | `guest@example.com` | `viewer`      | `usr_0005`   |

Password demo bersama: `demo1234`. Credential fiktif. Permission tiap akun berasal dari role fixture. Auditor memiliki role tetapi tidak memiliki akun login.

### 10.8. Route Guard

Urutan guard dashboard:

```text
AuthGuard -> ModuleAccessGuard -> CompositionProvider -> AppShell
```

- Belum login → `/login?next=...`.
- Session expired → `/session-expired?next=...`.
- Session invalid → `/unauthorized`.
- Module disabled → `/access-denied?reason=disabled&from=...`.
- Permission tidak cukup → `/access-denied?from=...`.
- Route tidak dikenal dibiarkan agar Next.js menangani 404.
- `AuthPageGuard` mengalihkan user authenticated dari halaman form auth ke safe `next` atau `/dashboard`.
- `getSafeNextPath` hanya menerima path internal, menolak `//`, backslash, protocol, dan path auth.

Guard ini hanya simulasi. Jangan mengklaim sebagai security boundary.

---

## 11. Configuration-Driven Architecture

### 11.1. Prinsip

Navigasi, module, preset, dan widget tidak boleh tersebar sebagai hardcoded configuration di banyak file.

Gunakan centralized registry di `composition/`.

### 11.2. AppConfig

File: `composition/app.config.ts`.

```ts
export interface AppConfig {
  name: string
  description: string
  logo?: string
  modules: ModuleConfig[]
  dashboardPreset: DashboardPresetId
  appearance: AppearanceConfig
}
```

`APP_CONFIG` static. `dashboardPreset` default `general-business`. `appearance` memakai `DEFAULT_APPEARANCE`; theme mode runtime tetap dikelola `next-themes`. Validasi Zod memeriksa module ID unik, route unik, permission valid, preset valid, dan widget preset terdaftar. Tidak ada route per preset.

### 11.3. ModuleConfig

File: `composition/registries/module.registry.ts`.

```ts
export interface ModuleConfig {
  id: ModuleId
  label: string
  description: string
  route: string
  icon: ModuleIconName
  group: ModuleGroupId
  phase: 6 | 7 | 8
  enabled: boolean
  requiredPermissions: Permission[]
}
```

`MODULE_REGISTRY` adalah sumber label, route, icon, group, permission, phase, dan enabled. Semua module enabled pada AppConfig default. Helper: `getModuleById`, `getModuleByPath`, `getActiveModule`.

Icon identifier divalidasi melalui union type dan mapping icon terkontrol. Jangan melakukan dynamic import icon dari string arbitrer.

### 11.4. NavigationItem

File: `composition/registries/navigation.registry.ts`.

```ts
export interface NavigationItem {
  id: NavigationItemId
  label: string
  href: string
  icon: NavigationIconName
  group: NavigationGroupId
  description: string
  requiredPermissions: Permission[]
  enabled: boolean
  phase: 6 | 7 | 8
}
```

`NAVIGATION_ITEMS` diturunkan dari `MODULE_REGISTRY`. `useAuthorizedNavigation()` memfilter module disabled dan permission, lalu mengelompokkan hasilnya untuk sidebar, drawer, breadcrumb, dan command palette. Direct URL tetap diperiksa `ModuleAccessGuard`.

### 11.5. DashboardPreset

File: `composition/presets/`.

```ts
export interface DashboardWidgetConfig {
  widgetId: WidgetId
  title: string
  description?: string
  size: "small" | "medium" | "large"
  order: number
  visible: boolean
}

export interface DashboardPreset {
  id: DashboardPresetId
  name: string
  description: string
  defaultRange: 7 | 14 | 30 | 90
  widgets: DashboardWidgetConfig[]
  metrics: DashboardMetricConfig[]
  charts: DashboardPresetCharts
  recordView?: DashboardRecordViewConfig
  quickActions?: ModuleId[]
}
```

Preset terdaftar:

- `general-business`, default.
- `saas`.
- `ecommerce`.
- `finance`.
- `project-management`.
- `crm`.

Phase 5 menyediakan definitions. Phase 6 menambahkan renderer, data, preset selector, dan date range.

### 11.6. WidgetDefinition

File: `composition/registries/widget.registry.ts`.

```ts
export interface WidgetDefinition {
  id: WidgetId
  name: string
  kind: WidgetKind
  defaultSize: "small" | "medium" | "large"
  requiredPermissions?: Permission[]
}
```

10 widget generik terdaftar: metric, line, area, bar, donut, activity, table, progress, actions, deadline. Konfigurasi widget dan implementasi widget dipisahkan. Renderer memakai mapping kind terkontrol. Jangan merender komponen dari string yang tidak tervalidasi.

### 11.7. Dashboard Runtime

```text
DashboardPreset
  -> DashboardService
  -> DashboardRepository
  -> DashboardFixture
  -> DashboardSnapshot
  -> DashboardWidgetView[]
```

Ketentuan:

- Data dashboard memakai read model mandiri di `features/dashboard`.
- Fixture deterministik 180 hari berada di `infrastructure/mock/datasets/dashboard.mock.ts`.
- Fixture tidak masuk `MockDatabase` dan tidak dipersistensikan.
- Preset selector menyimpan preview ID di localStorage `uad-dashboard-preset-v1`.
- `APP_CONFIG.dashboardPreset` tetap menjadi default deployment.
- Date range `7/14/30/90` disimpan sebagai state, bukan localStorage.
- Perbandingan memakai periode sebelumnya dengan panjang sama.
- Chart memakai Recharts dan palette CSS mengikuti theme preset.
- Query `?state=empty` dan `?state=error` hanya untuk QA.

### 11.8. Registry Rules

- Gunakan typed configuration.
- Validasi konfigurasi.
- Hindari duplikasi ID.
- Jangan membuat circular dependency.
- Pisahkan registry berdasarkan domain.
- Disabled module tidak muncul di navigation.
- Permission filtering konsisten.
- Preset hanya memakai widget terdaftar.
- Registry bukan plugin runtime system.
- Plugin lifecycle dan dynamic package loading di luar scope.

---

## 12. Theme & Design System Architecture

### 12.1. Theme Flow

```text
Theme configuration
       │
       ▼
Theme provider
       │
       ▼
CSS variables
       │
       ▼
Shared UI components
       │
       ▼
Feature components
```

Feature tidak boleh mengimplementasikan theme logic sendiri.

### 12.2. ThemeConfig

Tipe kanonik berada di `lib/types/theme.ts`.

```ts
export type ThemeMode = "light" | "dark" | "system"
export type ThemePresetId =
  | "default"
  | "modern-blue"
  | "violet-saas"
  | "emerald-business"
  | "neutral-minimal"
  | "high-contrast"
export type RadiusVariant = "sharp" | "subtle" | "modern" | "rounded"
export type Density = "compact" | "balanced" | "comfortable"
export type SidebarVariant = "expanded" | "collapsed" | "icon-only" | "floating"
export type SurfaceVariant = "flat" | "subtle" | "layered"

export interface AppearanceConfig {
  preset: ThemePresetId
  accentColor: string | null
  radius: RadiusVariant
  density: Density
  sidebar: {
    variant: SidebarVariant
  }
  typography: {
    fontFamily: string
  }
  surface: SurfaceVariant
  chartPalette: string
}

export interface ThemeConfig extends AppearanceConfig {
  mode: ThemeMode
}
```

Catatan:

- Tidak ada mode `custom`. Custom berarti accent, preset, radius, density, sidebar, typography, surface, dan chart palette.
- `AppearanceConfig` adalah bagian yang dipersist. `ThemeConfig` adalah bentuk runtime; `mode` berasal dari `next-themes`.
- Nilai default dan metadata preset berada di `lib/config/theme.ts`.
- Storage key: `uad-appearance-v1` untuk appearance dan `uad-theme-mode` untuk mode.
- Custom accent hanya berlaku jika lolos validasi kontras light dan dark.
- ThemeConfig adalah tipe kanonik. DESIGN.md hanya menjelaskan UX dan nilai visual.

### 12.2a. Appearance Update API

`AppearanceProvider` menyediakan:

```ts
updateAppearance(patch: Partial<AppearanceConfig>): AppearanceApplyResult
```

Behavior:

- Merge patch dengan `config` aktif, bukan draft.
- Validasi accent bila ada.
- Simpan ke localStorage dan update store.
- Clear draft override.
- Apply ke DOM.
- Return `{ ok: true }` atau `{ ok: false, error }`.

Dipakai sidebar layout menu dan shortcut `Ctrl/Cmd + B`.

### 12.3. Persistence

- Gunakan `next-themes` untuk mode.
- Simpan preferensi appearance di local storage.
- Jangan akses browser storage saat server rendering.
- Hindari flash of incorrect theme.
- Inline appearance script juga menulis `data-sidebar`; CSS memakai attribute itu untuk first paint sebelum hydration.
- Validasi data yang dibaca.
- Fallback ke default theme.
- Sediakan reset.
- Persistence terpisah dari komponen UI.

### 12.4. Theme Customizer

Fungsi:

- Mengubah mode.
- Memilih preset.
- Mengubah accent color.
- Mengubah radius.
- Mengubah density.
- Mengubah sidebar.
- Mengubah typography.
- Mengubah surface.
- Mengubah chart palette.
- Reset theme.

Theme customizer tidak mengubah token secara manual di setiap halaman.

### 12.5. Token Ownership

- Nilai token kanonik berada di `app/globals.css`.
- Definisi nilai visual berada di DESIGN.md.
- Tipe konfigurasi berada di ARCHITECTURE.md.
- Komponen hanya memakai semantic token.

---

## 13. Cross-Cutting Concerns

### 13.1. Logging

- Hindari console logging yang tidak perlu.
- Gunakan centralized logger jika logging dibutuhkan.
- Jangan mencatat data sensitif.
- Pisahkan development dan production logging.
- Jangan menampilkan error internal ke pengguna.

### 13.2. Notifications

Notification feature menangani:

- Notification list.
- Read/unread state.
- Kategori.
- Preference.
- Mark as read / mark all as read.
- Delete.

Implementasi awal memakai mock data. Real-time notification di luar scope.

### 13.3. Files

File management adalah simulasi UI.

Abstraction mencakup:

- File listing.
- Metadata.
- Upload simulation.
- Download simulation.
- Delete simulation.
- Grid/list view.
- Search.
- Kategori.

Mock file storage bukan penyimpanan produksi.

### 13.4. Analytics & Reports

- Analytics memakai repository abstraction.
- Chart menerima typed data.
- Chart tidak mengakses repository langsung.
- Transformation berada di service/mapper.
- Export CSV adalah fitur UI; PDF export adalah interface, bukan generator produksi.

### 13.5. Internationalization Readiness

- i18n bukan requirement awal.
- Jangan mengunci seluruh teks UI secara langsung jika centralized label mudah dilakukan.
- Jangan menambahkan framework i18n sebelum dibutuhkan.

### 13.6. Formatting

- Tanggal, angka, dan mata uang diformat melalui utility shared.
- Gunakan locale dan timezone dari konfigurasi aplikasi.
- Gunakan `tabular-nums` untuk angka yang perlu disejajarkan.

---

## 14. Validation Architecture

Gunakan Zod untuk:

- Form validation.
- Configuration validation.
- Query parameter validation.
- Mock data validation jika diperlukan.
- API response validation pada boundary.

Schema ditempatkan berdasarkan domain:

```text
features/users/schemas/
├── user.schema.ts
├── create-user.schema.ts
└── update-user.schema.ts
```

Aturan:

- Nama schema jelas.
- Hindari duplikasi validasi.
- Gunakan inferred types jika sesuai.
- Bedakan input schema dan domain model.
- TypeScript types tidak memvalidasi data runtime.

---

## 15. Security Architecture

### 15.1. Scope

Template awal tidak memiliki backend authentication dan authorization nyata. Arsitektur harus siap untuk integrasi backend yang aman.

### 15.2. Frontend Rules

- Jangan menyimpan secret di client-side.
- Jangan menyimpan password asli.
- Jangan menganggap permission UI sebagai authorization enforcement.
- Jangan mengekspos private environment variables.
- Validasi data dari external source.
- Hindari unsafe HTML injection.
- Hindari menampilkan error internal.
- Jangan menganggap local storage sebagai credential store aman.

### 15.3. Future Backend Security

Saat backend diintegrasikan, dukung:

- Server-side authentication.
- Server-side authorization.
- Secure session handling.
- CSRF protection sesuai backend.
- Input validation.
- Rate limiting.
- Secure file handling.
- Access control.
- Audit logging untuk operasi penting.

Security enforcement berada di backend atau server boundary yang dipercaya.

---

## 16. Testing Architecture

### 16.1. Strategy

| Test        | Tujuan                     | Tool                  |
| ----------- | -------------------------- | --------------------- |
| Unit        | Fungsi dan business logic  | Vitest                |
| Component   | Rendering dan interaksi UI | React Testing Library |
| Integration | Hubungan antar-layer       | Vitest                |
| E2E         | Alur pengguna              | Playwright            |

Status tool: Vitest installed. React Testing Library dan Playwright planned. Lihat IMPLEMENTATION_PLAN Phase 2 dan Phase 11.

### 16.2. Unit Test Priority

- Services.
- Repository behavior.
- Utility functions.
- Permission helpers.
- Configuration validation.
- Data transformation.
- Theme utilities.
- Formatting.

### 16.3. Component Test Priority

- Button.
- Form.
- Dialog.
- Dropdown.
- Sidebar.
- Topbar.
- Data table.
- Theme customizer.
- Permission-aware components.

Test perilaku pengguna, bukan implementation details.

### 16.4. Integration Test

- Feature hook + service.
- Service + repository.
- Mock authentication flow.
- Dashboard preset registry.
- Module registry.
- Permission filtering.
- Theme persistence.

Gunakan dependency injection agar implementasi dapat diganti saat testing.

### 16.5. E2E Flow

1. Buka halaman login.
2. Login dengan akun demo.
3. Masuk dashboard.
4. Navigasi antarhalaman.
5. Buka users.
6. Search dan filter.
7. Buka dan isi form.
8. Ubah theme.
9. Ubah sidebar state.
10. Uji permission akun demo.
11. Logout.

### 16.6. Rules

- Deterministic.
- Tidak bergantung data eksternal.
- Fixture konsisten.
- Mock external dependency.
- Jangan menguji implementation details.
- Test error dan empty state.
- Test responsive behavior pada alur utama.

---

## 17. Performance Architecture

### 17.1. Principles

- Server Components by default.
- Client Components hanya saat dibutuhkan.
- Hindari dependency berlebihan.
- Dynamic import selektif.
- Optimalkan asset dan image.
- Hindari re-render tidak perlu.
- Stable keys.
- Global state kecil.
- Chart rendering dioptimalkan.
- Pagination untuk dataset besar.

### 17.2. Data Performance

- Pagination.
- Jangan memuat seluruh dataset jika tidak perlu.
- Filtering/sorting mempertimbangkan ukuran dataset.
- Server-side pagination didukung repository contract.
- Hindari perhitungan kompleks saat render.
- Memoization hanya jika memberi manfaat nyata.

### 17.3. Bundle Performance

- Hindari import library besar untuk sebagian kecil fungsi.
- Pisahkan chart-heavy component.
- Jangan memuat komponen yang tidak dipakai.
- Evaluasi dependency baru.
- Gunakan bundle analysis jika perlu.

### 17.4. Targets

- Lighthouse Performance: 90+.
- Lighthouse Accessibility: 95+.
- Lighthouse Best Practices: 95+.

Target adalah sasaran pengujian pada build production, bukan jaminan semua environment.

---

## 18. Environment Configuration

### 18.1. Variables

```env
# Application (public)
NEXT_PUBLIC_APP_NAME="Universal Admin Dashboard"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_ENV="development"

# Data source (server-side)
DATA_SOURCE="mock"

# Future backend integration (server-side)
API_BASE_URL=""
API_TIMEOUT="10000"
```

Aturan:

- `NEXT_PUBLIC_` hanya untuk nilai yang boleh diekspos.
- Secret dan credential tidak boleh memakai prefix `NEXT_PUBLIC_`.
- Validasi environment.
- Jangan membaca env secara acak di feature.
- Sediakan fallback aman untuk development.
- `API_BASE_URL` dan `API_TIMEOUT` hanya diperlukan saat integrasi backend.

### 18.2. Validation

- Gunakan `lib/config/env.schema.ts` untuk schema Zod murni.
- `lib/config/env.server.ts` memakai `import "server-only"`.
- `lib/config/env.client.ts` hanya memvalidasi `NEXT_PUBLIC_*`.
- Jangan mengimpor server-only config ke Client Components.
- Jangan mencetak nilai secret ke log.
- `DATA_SOURCE` dipilih di server dan dikirim ke `CompositionProvider` sebagai prop.

### 18.3. Files

- `.env.example` masuk Git.
- `.env.local` tidak masuk Git.
- `.gitignore` harus mengecualikan `.env*` tetapi mengizinkan `.env.example`.

---

## 19. Coding Standards & Dependency Rules

### 19.1. TypeScript

- Strict mode.
- Hindari `any`.
- Explicit interface/type untuk public contract.
- Hindari type assertion tanpa alasan.
- Gunakan inference jika jelas.
- Discriminated union untuk state kompleks.
- Validasi data eksternal saat runtime.

### 19.2. Naming

| Elemen           | Convention        | Contoh               |
| ---------------- | ----------------- | -------------------- |
| File             | kebab-case        | `user-table.tsx`     |
| Component export | PascalCase        | `UserTable`          |
| Hook             | camelCase + `use` | `useUsers`           |
| Service          | `.service.ts`     | `user.service.ts`    |
| Repository       | `.repository.ts`  | `user.repository.ts` |
| Store            | `.store.ts`       | `sidebar.store.ts`   |
| Schema           | `.schema.ts`      | `user.schema.ts`     |
| Types            | `.types.ts`       | `user.types.ts`      |
| Constant         | UPPER_SNAKE_CASE  | `DEFAULT_PAGE_SIZE`  |
| Utility          | kebab-case        | `format-currency.ts` |

### 19.3. Imports

Gunakan path alias:

```ts
import { Button } from "@/components/ui/button"
import { UserManagement } from "@/features/users"
import { cn } from "@/lib/utils"
```

Hindari relative import yang terlalu panjang.

`cn` selalu diambil dari `@/lib/utils`, bukan langsung dari package `cn`.

### 19.4. Code Quality

- Hindari abstraksi tanpa kebutuhan.
- Hindari duplikasi logic.
- Hindari komponen terlalu besar.
- Hindari circular dependency.
- Pisahkan business logic dari presentation.
- Komentar hanya untuk keputusan yang tidak jelas.
- Jangan meninggalkan placeholder tanpa penjelasan.

### 19.5. Dependency Management

Sebelum menambah dependency:

1. Cek apakah kebutuhan bisa dipenuhi library yang ada.
2. Evaluasi bundle size.
3. Evaluasi maintenance dan kompatibilitas.
4. Hindari fungsi tumpang tindih.
5. Dokumentasikan dependency fundamental.
6. Perbarui tabel status di dokumen ini.

---

## 20. Architecture Boundaries

### 20.1. In Scope

- Single Next.js application.
- Modular feature structure.
- Repository contract.
- Service layer.
- Mock data provider.
- Backend adapter readiness.
- Mock authentication.
- Mock role dan permission.
- Configuration-driven registry.
- Dashboard presets.
- Theme architecture.
- UI state management.
- Testing foundation.

### 20.2. Out of Scope

- Production authentication backend.
- Database.
- Production API.
- Real payment processing.
- Real file storage.
- Real-time messaging.
- Production authorization enforcement.
- Microservices.
- Distributed architecture.
- Monorepo.
- Runtime plugin marketplace.
- Backend infrastructure deployment.

### 20.3. Future Extension Points

- Backend integration.
- Real auth provider.
- Server-side permission enforcement.
- Multi-tenant support.
- Additional preset.
- Additional business module.
- Internationalization.
- Server-side analytics.
- Real file storage.
- Real notification service.

Extension point bukan kewajiban implementasi sekarang.

---

## 21. Implementation Workflow

Urutan phase, task, dependency, prioritas, dan status ada di [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).

Aturan arsitektur:

- Jangan melewati fondasi arsitektur dan design system.
- Jangan membuat seluruh fitur sebelum core architecture tervalidasi.
- Setiap phase harus memiliki deliverable dan acceptance.
- Perbarui IMPLEMENTATION_PLAN saat status berubah.

---

## 22. Architecture Acceptance Criteria

### 22.1. Structure

- [ ] Satu Next.js application.
- [ ] Feature-centric root-level structure.
- [ ] Routing dipisahkan dari business logic.
- [ ] Setiap feature punya batas tanggung jawab.
- [ ] `lib/` tidak bergantung pada feature.
- [ ] Tidak ada circular dependency.

### 22.2. Data

- [ ] UI tidak mengakses mock data langsung.
- [ ] Repository interface tersedia.
- [ ] Mock repository mengimplementasikan contract.
- [ ] Service menangani workflow.
- [ ] Data source dapat diganti tanpa mengubah UI.
- [ ] Error handling konsisten.

### 22.3. State

- [ ] Zustand hanya untuk global UI state.
- [ ] Local state memakai React state.
- [ ] Form memakai React Hook Form.
- [ ] Validasi memakai Zod.
- [ ] URL state untuk filter/pagination yang perlu dibagikan.
- [ ] Server data tidak diduplikasi ke Zustand.

### 22.4. Auth

- [ ] Mock login berfungsi.
- [ ] Mock logout berfungsi.
- [ ] 5 akun demo tersedia.
- [ ] Role dan permission disimulasikan.
- [ ] Navigation mengikuti permission.
- [ ] Action UI mengikuti permission.
- [ ] Mock auth tidak diklaim sebagai production security.

### 22.5. Configuration

- [ ] Module registry tersedia.
- [ ] Navigation configuration tersedia.
- [ ] Dashboard preset registry tersedia.
- [ ] Widget registry tersedia.
- [ ] Configuration typed.
- [ ] Invalid configuration dapat dideteksi.

### 22.6. Quality

- [ ] TypeScript strict.
- [ ] ESLint berjalan.
- [ ] Unit test berjalan.
- [ ] Component test berjalan.
- [ ] Integration test berjalan.
- [ ] E2E alur utama berjalan.
- [ ] Tidak ada `any` tanpa alasan.
- [ ] Tidak ada dependency tidak perlu.

---

## 23. Instructions for AI Coding Agents

### 23.1. Before Coding

1. Baca PRD.
2. Baca DESIGN.
3. Baca ARCHITECTURE.
4. Baca DEVELOPMENT.
5. Baca COMPONENTS.
6. Baca IMPLEMENTATION_PLAN.
7. Periksa struktur repo aktual.
8. Identifikasi komponen, utility, dan dependency yang sudah ada.
9. Tentukan scope perubahan.

Jangan mengasumsikan struktur hanya dari dokumen jika repo berbeda. Perbaiki dokumen atau kode secara eksplisit, jangan diam-diam.

### 23.2. Architecture Rules

Wajib:

- Modular monolith.
- Feature-centric.
- Pisahkan presentation, application, domain, infrastructure.
- Repository Pattern.
- Service Layer.
- Mock repository sebagai data source awal.
- Configuration-driven registry.
- Zustand hanya untuk global UI state.
- Server Components default.
- Backend independence.

### 23.3. Code Rules

- TypeScript strict.
- Hindari `any`.
- Interface/type jelas.
- Jangan taruh business logic di UI.
- Jangan akses repository langsung dari komponen presentational.
- Jangan taruh mock data di JSX.
- Jangan buat duplicate shared component.
- Jangan tambah dependency tanpa kebutuhan.
- Jangan hardcode theme value.
- Jangan buat file/folder yang tidak perlu.

### 23.4. Change Management

- Periksa dampak ke feature lain.
- Pertahankan repository contract.
- Hindari breaking change yang tidak perlu.
- Perbarui dokumen saat struktur berubah.
- Jalankan lint, typecheck, dan test relevan.
- Jelaskan trade-off jika menyimpang dari dokumen.

### 23.5. Definition of Done

- Mengikuti architecture boundaries.
- UI mengikuti DESIGN.
- TypeScript tanpa error.
- Lint tanpa error.
- Loading, empty, error state tersedia jika relevan.
- Responsive diuji.
- Accessibility diperiksa.
- Test tersedia sesuai kebutuhan.
- Mock implementation tidak diklaim sebagai production.
- Dokumentasi diperbarui.

---

## 24. Final Architecture Principles

| Principle        | Makna                                    |
| ---------------- | ---------------------------------------- |
| Modular          | Setiap domain punya tanggung jawab jelas |
| Maintainable     | Mudah dipahami dan dipelihara            |
| Reusable         | Dapat dipakai berbagai aplikasi          |
| Backend agnostic | Tidak terikat backend tertentu           |
| Configurable     | Modul dan tampilan dapat dikonfigurasi   |
| Testable         | Dependency dapat diganti                 |
| Type safe        | TypeScript strict                        |
| Accessible       | Target WCAG 2.2 AA                       |
| Progressive      | Kompleksitas ditambah saat diperlukan    |

Universal Admin Dashboard adalah fondasi frontend modular, reusable, dan backend agnostic.

**Build Once. Configure Easily. Integrate Anywhere.**
