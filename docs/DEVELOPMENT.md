# DEVELOPMENT.md

**Universal Admin Dashboard — Development Guide**

| Metadata            | Detail                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dokumen             | Development Guide                                                                                                                                                        |
| Produk              | Universal Admin Dashboard                                                                                                                                                |
| Versi dokumen       | 1.0.0                                                                                                                                                                    |
| Versi produk        | 0.0.1                                                                                                                                                                    |
| Status              | Target Specification                                                                                                                                                     |
| Bahasa              | Indonesia                                                                                                                                                                |
| Terakhir diperbarui | 2026-12-10                                                                                                                                                               |
| Dokumen terkait     | [PRD.md](./PRD.md), [DESIGN.md](./DESIGN.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [COMPONENTS.md](./COMPONENTS.md), [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) |

Panduan teknis untuk inisialisasi, pengembangan, pengujian, dan deployment.

## Daftar Isi

1. Tujuan Dokumen
2. Development Principles
3. Prerequisites
4. Project Initialization
5. Technology Stack Setup
6. Project Structure
7. Environment Configuration
8. Application Configuration
9. Feature Development Workflow
10. Mock Data and Demo Environment
11. Theme and Design System Implementation
12. Data Table Development
13. Forms and Validation
14. State Management
15. Routing and Navigation
16. Component Development Standards
17. Git Workflow
18. Testing Strategy
19. Quality Gates
20. Package Scripts
21. Performance and Accessibility
22. Troubleshooting
23. Deployment Guide
24. AI Coding Agent Guidelines
25. Definition of Done
26. Development Phases
27. Final Development Rules
28. Final Product Development Principle

---

## 1. Tujuan Dokumen

Dokumen ini menjadi pedoman implementasi teknis: setup, workflow, command, mock data, table, form, state, routing, testing, quality gate, deployment, dan aturan agent.

### 1.1. Hubungan dengan Dokumen Lain

| Dokumen                  | Tanggung jawab                                                |
| ------------------------ | ------------------------------------------------------------- |
| `PRD.md`                 | Kebutuhan produk, fitur, scope, acceptance                    |
| `DESIGN.md`              | Visual system, token, komponen visual, UX                     |
| `ARCHITECTURE.md`        | Struktur aplikasi, layer, dependency, route map, kontrak data |
| `DEVELOPMENT.md`         | Cara implementasi, testing, menjalankan aplikasi              |
| `COMPONENTS.md`          | Katalog komponen dan API                                      |
| `IMPLEMENTATION_PLAN.md` | Phase, task, status                                           |

**Aturan utama:** Jangan memakai DEVELOPMENT.md untuk mengubah keputusan produk atau arsitektur. Perubahan keputusan dilakukan di dokumen otoritatifnya.

Jika ditemukan konflik, identifikasi dulu. Jangan membuat keputusan arsitektur baru secara sepihak.

---

## 2. Development Principles

### 2.1. General

1. TypeScript strict aktif.
2. Hindari `any`.
3. Server Components default.
4. Client Components hanya untuk interaktivitas/browser API.
5. Modular architecture berbasis feature.
6. Pisahkan UI dari business logic dan data access.
7. Repository pattern untuk data.
8. Service layer untuk business logic.
9. Centralized configuration untuk module, navigation, dan preset.
10. Reusable component tanpa abstraksi berlebihan.
11. Setiap fitur punya loading, empty, error, dan success state.
12. Jangan mengimplementasikan backend sungguhan pada tahap mock-first.

### 2.2. Philosophy

- Build Once, Reuse Everywhere.
- Configuration over Hardcoding.
- Type Safety over Convenience.
- Reusable over Duplicated.
- Explicit Dependencies over Hidden Dependencies.
- Mock First, Backend Ready.
- Accessible by Default.

---

## 3. Prerequisites

### 3.1. Required Software

| Software    | Keterangan                                                    |
| ----------- | ------------------------------------------------------------- |
| Node.js     | Minimum 20.9.0; gunakan LTS yang kompatibel dengan Next.js 16 |
| Bun         | Package manager utama; repo memakai `bun.lock`                |
| Git         | Version control                                               |
| Code Editor | VS Code atau sejenis                                          |
| Browser     | Browser modern                                                |

Environment saat ini memakai Node.js 26.9.0 dan Bun 1.4.0. Itu bukan versi minimum yang diwajibkan.

### 3.2. Verify

```bash
node --version
bun --version
git --version
```

Jika Bun belum tersedia:

```bash
curl -fsSL https://bun.sh/install | bash
```

Jangan memakai pnpm atau npm untuk install dependency proyek ini. Lockfile kanonik adalah `bun.lock`.

### 3.3. Package Manager Pin

`package.json` belum memiliki field `packageManager`. Tambahkan saat Phase 1:

```json
{
  "packageManager": "bun@1.4.0"
}
```

Ganti versi dengan versi Bun yang benar-benar dipakai.

---

## 4. Project Initialization

### 4.1. Create Next.js Application

Untuk project baru:

```bash
bun create next-app@latest universal-admin-dashboard
```

Pilihan:

| Configuration    | Selection                               |
| ---------------- | --------------------------------------- |
| TypeScript       | Yes                                     |
| ESLint           | Yes                                     |
| Tailwind CSS     | Yes                                     |
| `src/` directory | No                                      |
| App Router       | Yes                                     |
| Import alias     | `@/*`                                   |
| React Compiler   | No, kecuali ada evaluasi kompatibilitas |

Repo saat ini sudah diinisialisasi. Jangan membuat ulang project.

### 4.2. Git

```bash
git init
git branch -M main
```

File wajib:

```text
.gitignore
package.json
bun.lock
tsconfig.json
next.config.ts
```

### 4.3. TypeScript

`tsconfig.json` saat ini:

- `strict: true`.
- `noEmit: true`.
- `moduleResolution: "bundler"`.
- `paths: { "@/*": ["./*"] }`.
- Include `next-env.d.ts`, `**/*.ts`, `**/*.tsx`, `.next/types`, `.next/dev/types`.

Jangan mengganti konfigurasi bawaan tanpa alasan.

### 4.4. Dependency Version Policy

- Gunakan versi stable.
- Hindari prerelease, beta, canary untuk produksi.
- Simpan versi via `bun.lock`.
- Jangan upgrade otomatis.
- Jangan hapus lockfile untuk menyelesaikan masalah instalasi.
- Upgrade terencana.
- Setelah upgrade, jalankan quality gate.
- Gunakan versi package yang kompatibel satu sama lain.

### 4.5. Next.js 16 Notes

- Turbopack default untuk `next dev` dan `next build`.
- `proxy.ts` menggantikan `middleware.ts`.
- `params` dan `searchParams` adalah `Promise` di Server Components.
- `next lint` tidak dipakai; gunakan ESLint CLI.
- Node minimum 20.9.0.
- Baca `node_modules/next/dist/docs/` sebelum menulis kode Next.js.

---

## 5. Technology Stack Setup

Stack kanonik dan status ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §3.

### 5.1. Installed

Sudah terpasang:

- Next.js 16.4.6.
- React 19.3.1.
- TypeScript 5.
- Tailwind CSS 4.
- shadcn 4.
- Base UI.
- Lucide React.
- next-themes.
- class-variance-authority.
- `cn`.
- tw-animate-css.
- Zustand.
- Sonner.
- cmdk.
- Zod.
- server-only.
- Recharts 3.11.3.
- react-is 19.3.1.
- React Hook Form 7.93.0.
- `@hookform/resolvers` 7.0.13.
- TanStack Table 9.3.1.
- ESLint.
- Prettier.
- Vitest.

### 5.2. Planned Installation

Pasang library berikut saat phase membutuhkan:

```bash
bun add motion
bun add -d @testing-library/react @testing-library/user-event \
    @testing-library/jest-dom jsdom @playwright/test
```

Jangan memasang semua sekaligus tanpa kebutuhan. Setelah install, perbarui tabel status di ARCHITECTURE.

### 5.3. shadcn/ui

shadcn 4 di proyek ini memakai Base UI, bukan Radix.

Inisialisasi:

```bash
bunx shadcn@latest init
```

Tambah komponen:

```bash
bunx shadcn@latest add button
bunx shadcn@latest add card
bunx shadcn@latest add dialog
bunx shadcn@latest add dropdown-menu
bunx shadcn@latest add input
bunx shadcn@latest add select
bunx shadcn@latest add table
bunx shadcn@latest add tooltip
```

Konfigurasi `components.json` saat ini:

- Style: `base-vega`.
- RSC: `true`.
- TSX: `true`.
- Base color: `neutral`.
- CSS variables: `true`.
- Icon library: `lucide`.
- Alias: `@/components`, `@/components/ui`, `@/lib`, `@/lib/utils`, `@/hooks`.

Ketentuan:

- shadcn/ui adalah source component yang dimiliki proyek.
- Sesuaikan komponen dengan DESIGN.
- Jangan menginstal ulang komponen yang sudah ada.
- Jangan mengasumsikan API Radix `asChild`. Ikuti API Base UI yang dihasilkan CLI (`render` prop).

### 5.4. Tailwind CSS 4

Tailwind 4 memakai CSS-first configuration.

- Tidak ada `tailwind.config.ts`.
- Token berada di `app/globals.css` melalui `@theme inline`.
- Import: `@import "tailwindcss"`.
- Animasi dasar: `tw-animate-css`.
- Breakpoint memakai default Tailwind.

Jangan membuat konfigurasi Tailwind terpisah yang menduplikasi token.

### 5.5. Class Utility

`lib/utils.ts` mengekspor `cn` dari package `cn`.

Gunakan:

```ts
import { cn } from "@/lib/utils"
```

Jangan mengimpor langsung dari package `cn` di komponen baru. Komponen lama yang masih `import { cn } from "cn"` diperbaiki saat Phase 2.

---

## 6. Project Structure

Struktur kanonik ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §4.

Ringkasan:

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

Aturan:

- Tidak ada `src/`.
- `lib/` menggantikan `shared/`.
- `stores/` di root.
- Mock data di `infrastructure/mock/`.
- Repository mock di `infrastructure/repositories/mock/`.
- `composition/` menghubungkan contract dan implementasi.

### 6.1. Feature Module Convention

```text
features/users/
├── components/
├── hooks/
├── schemas/
├── services/
├── repositories/
├── types/
├── config/
├── constants/
├── utils/
└── index.ts
```

Tidak semua folder wajib ada. Jangan membuat file kosong.

---

## 7. Environment Configuration

### 7.1. Files

```text
.env.example
.env.local
```

- `.env.example`: template, masuk Git.
- `.env.local`: konfigurasi lokal, tidak masuk Git.

`.gitignore` saat ini memakai `.env*`, sehingga `.env.example` juga terabaikan. Tambahkan exception:

```gitignore
!.env.example
```

### 7.2. Example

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

Jangan memakai `NEXT_PUBLIC_DATA_SOURCE`. Data source dipilih di composition root.

### 7.3. Centralized Validation

Target:

```text
lib/config/
├── env.schema.ts
├── env.server.ts
└── env.client.ts
```

Contoh:

```ts
import { z } from "zod"

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1),
  NEXT_PUBLIC_APP_URL: z.url(),
  NEXT_PUBLIC_APP_ENV: z.enum(["development", "staging", "production"]),
  NEXT_PUBLIC_MOCK_PERSISTENCE: z.enum(["memory", "local"]).default("memory"),
})

export const clientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
  NEXT_PUBLIC_MOCK_PERSISTENCE: process.env.NEXT_PUBLIC_MOCK_PERSISTENCE,
})
```

Ketentuan:

1. Validasi terpusat.
2. Jangan membaca env tersebar di feature.
3. Jangan mengekspos secret via `NEXT_PUBLIC_`.
4. Jangan commit credential.
5. Pisahkan server-only dan browser-safe config.
6. Gunakan `import "server-only"` di `env.server.ts`.
7. Jangan mencetak nilai secret ke log.

---

## 8. Application Configuration

Konfigurasi dipisahkan dari UI.

```text
composition/
├── registries/
│   ├── module.registry.ts
│   ├── navigation.registry.ts
│   └── widget.registry.ts
├── presets/
│   ├── general-business.preset.ts
│   ├── saas.preset.ts
│   ├── ecommerce.preset.ts
│   ├── finance.preset.ts
│   ├── project-management.preset.ts
│   └── crm.preset.ts
├── container.ts
└── providers.tsx
```

### 8.1. Module Registry

```ts
export interface ModuleConfig {
  id: string
  label: string
  description?: string
  route: string
  icon: string
  enabled: boolean
  navigationGroup?: string
  requiredPermissions?: string[]
}
```

- Identifier stabil.
- Jangan memakai nama tampilan sebagai identifier internal.
- Tipe kanonik ada di ARCHITECTURE.

### 8.2. Navigation Registry

Mengatur:

- Label.
- Route.
- Icon.
- Group.
- Urutan.
- Enabled state.
- Permission requirement.

Gunakan tipe eksplisit. Jangan membuat navigation configuration tidak tervalidasi.

### 8.3. Dashboard Presets

Preset:

- General Business.
- SaaS.
- E-commerce.
- Finance.
- Project Management.
- CRM.

Default preset berasal dari `AppConfig.dashboardPreset`. Dashboard menyediakan preview selector yang disimpan di localStorage `uad-dashboard-preset-v1`. Tidak ada route per preset.

Jangan menaruh business logic dashboard di page component.

### 8.4. Dashboard Runtime

Alur:

```text
DashboardPreset
  -> DashboardService
  -> DashboardRepository
  -> DashboardFixture
  -> DashboardSnapshot
  -> DashboardWidgetView
```

Ketentuan:

- Dashboard data berada di `features/dashboard`.
- Fixture deterministik 180 hari berada di `infrastructure/mock/datasets/dashboard.mock.ts`.
- Fixture tidak masuk MockDatabase dan tidak disimpan ke localStorage.
- Date range `7/14/30/90` adalah state React, bukan persistence.
- Preset switch mereset range ke `defaultRange` preset.
- Summary chart dan KPI memakai perbandingan periode sebelumnya.
- Chart memakai Recharts 3 dan `ResponsiveContainer`.
- Palette chart mengikuti theme preset melalui token `--chart-*`.
- Quick actions memakai module registry dan permission user.
- QA state: `/dashboard?state=empty` dan `/dashboard?state=error`.
- `?state` bukan fitur end user.

Jangan mengimpor `dashboard.mock.ts` langsung dari component.

---

## 9. Feature Development Workflow

```text
Types
  ↓
Schema
  ↓
Repository
  ↓
Service
  ↓
Hooks
  ↓
UI Components
  ↓
Registry Integration
  ↓
Tests
```

### 9.1. Types

```ts
export interface User {
  id: string
  name: string
  email: string
  status: "active" | "inactive" | "invited" | "suspended"
  createdAt: string
}
```

- Interface untuk object contract.
- Type untuk union, alias, komposisi.
- Hindari `any`.
- Jangan campur API response dan UI type jika berbeda.

### 9.2. Schemas

```ts
import { z } from "zod"

export const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  status: z.enum(["active", "inactive"]),
})

export type CreateUserInput = z.infer<typeof createUserSchema>
```

Sesuaikan API Zod dengan versi terpasang. Validasi di boundary: form submission dan data eksternal.

### 9.3. Repository Contract

```ts
export interface UserRepository {
  findAll(): Promise<User[]>
  findById(id: string): Promise<User | null>
  create(data: CreateUserInput): Promise<User>
  update(id: string, data: Partial<CreateUserInput>): Promise<User>
  delete(id: string): Promise<void>
}
```

- Contract di domain feature.
- Mock implementation di infrastructure.
- API implementation ditambahkan kemudian.
- UI tidak mengakses mock dataset langsung.
- Jangan memasukkan business logic ke repository.

### 9.4. Mock Repository

```ts
export class MockUserRepository implements UserRepository {
  async findAll(): Promise<User[]> {
    return mockUsers
  }

  async findById(id: string): Promise<User | null> {
    return mockUsers.find((user) => user.id === id) ?? null
  }

  async create(data: CreateUserInput): Promise<User> {
    const user: User = {
      id: crypto.randomUUID(),
      ...data,
      createdAt: new Date().toISOString(),
    }

    return user
  }

  async update(id: string, data: Partial<CreateUserInput>): Promise<User> {
    const existingUser = await this.findById(id)

    if (!existingUser) {
      throw new Error("User not found")
    }

    return {
      ...existingUser,
      ...data,
    }
  }

  async delete(id: string): Promise<void> {
    const existingUser = await this.findById(id)

    if (!existingUser) {
      throw new Error("User not found")
    }
  }
}
```

Ilustrasi kontrak. Implementasi nyata wajib memakai mock store konsisten agar perubahan bertahan selama sesi demo dan dapat di-reset.

Jangan membuat repository yang terlihat berhasil tetapi tidak melakukan operasi yang dijanjikan.

### 9.5. Service Layer

```ts
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async getUsers(): Promise<User[]> {
    return this.userRepository.findAll()
  }

  async createUser(input: CreateUserInput): Promise<User> {
    const validatedInput = createUserSchema.parse(input)

    return this.userRepository.create(validatedInput)
  }
}
```

- Service tidak bergantung pada React.
- Service tidak mengakses UI state.
- Business rule di service/domain.
- Error ditangani eksplisit.

### 9.6. Hooks

Tanggung jawab:

- Mengambil data.
- Loading state.
- Error state.
- Mutation.
- Interaksi UI reusable.

Jangan menjadikan custom hook tempat seluruh business logic.

React state untuk local; Zustand untuk global UI.

Jika data fetching kompleks, evaluasi TanStack Query sesuai ARCHITECTURE.

### 9.7. UI Components

Urutan:

1. Page structure.
2. Feature component.
3. Form.
4. Data table.
5. Dialog/dropdown.
6. Loading.
7. Empty.
8. Error.
9. Success feedback.
10. Responsive.

Gunakan `components/ui` sebagai fondasi. Ikuti DESIGN dan COMPONENTS.

### 9.8. Registry Integration

Periksa:

- Module enabled.
- Navigation entry.
- Route.
- Icon.
- Permission requirement.
- Dashboard preset jika relevan.

Jangan membuat navigation item/widget tanpa implementasi.

### 9.9. Tests

| Layer         | Fokus                      |
| ------------- | -------------------------- |
| Types/schemas | Input validation           |
| Repository    | Data access behavior       |
| Service       | Business rules             |
| Hooks         | Loading, error, data state |
| Components    | Rendering dan interaction  |
| Integration   | Hubungan antar-layer       |
| E2E           | Alur utama                 |

---

## 10. Mock Data and Demo Environment

Aplikasi memakai mock-first development.

### 10.1. Structure

```text
infrastructure/
├── mock/
│   ├── datasets/
│   │   ├── shared.ts
│   │   ├── users.mock.ts
│   │   ├── roles.mock.ts
│   │   ├── notifications.mock.ts
│   │   └── audit-logs.mock.ts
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
        └── audit-log.mock-repository.ts
```

### 10.2. Deterministic Fixtures

- Dataset awal konsisten.
- ID fixture stabil.
- Relasi tidak acak.
- Data test dapat diprediksi.
- Dashboard konsisten selama dataset sama.
- Hindari random untuk data assertion.
- Variasi visual memakai dataset deterministik tambahan.

### 10.3. Demo Accounts

| User             | Role          | Purpose               |
| ---------------- | ------------- | --------------------- |
| Alex Super Admin | `super_admin` | Seluruh modul         |
| Adam Admin       | `admin`       | Administrasi umum     |
| Sarah Manager    | `manager`     | Dashboard dan laporan |
| John Staff       | `staff`       | Akses operasional     |
| Guest Viewer     | `viewer`      | Read-only             |

Credential fiktif. Jangan memakai password asli.

### 10.4. Reset

Reset harus:

1. Mengembalikan dataset ke fixture awal.
2. Menghapus perubahan demo tersimpan.
3. Mengembalikan state terkait ke default.
4. Menjaga konsistensi antarfitur.
5. Memberi feedback.

Reset hanya menghapus data demo aplikasi. Jangan menghubungkan reset dengan data eksternal.

### 10.5. Persistence

Pilihan:

- In-memory store default.
- Browser storage opt-in via `NEXT_PUBLIC_MOCK_PERSISTENCE="local"`.
- Adapter storage tervalidasi.

Jika browser storage:

- Key `uad-mock-v1`.
- Validasi version dan schema saat membaca.
- Tangani storage kosong/rusak.
- Jangan simpan credential sensitif.
- Jangan akses browser storage di Server Components.
- Sediakan reset.
- Save failure tidak menggagalkan mutasi di memory.

Jangan menganggap in-memory server terisolasi per user atau bertahan antar-request.

### 10.6. Mock Authentication

Implementasi:

- Login nyata terhadap 5 akun demo dan password `demo1234`.
- Session localStorage `uad-auth-session-v1`, umur 8 jam fixed.
- Restore, expiry, invalid payload, logout, dan sinkronisasi lintas tab.
- `AuthProvider` di root layout; `AuthService` dibuat oleh `composition/auth.ts`.
- `AuthGuard`, `ModuleAccessGuard`, dan `AuthPageGuard` memakai resolver murni di `features/auth/utils/guard-decisions.ts`.
- Permission helper murni dan `PermissionGate`.
- Navigation difilter oleh `useAuthorizedNavigation()` berdasarkan module enabled dan permission.
- Direct URL dicek `ModuleAccessGuard`, bukan hanya sidebar.
- Safe `next` hanya menerima path internal dan menolak path auth.

Workflow menambah akun demo:

1. Pastikan user fixture tersedia.
2. Pastikan role fixture memiliki key yang sesuai.
3. Tambahkan entry `DEMO_ACCOUNTS`.
4. Tambahkan test mapping dan authorized navigation.

**Batasan keamanan:** Mock authentication bukan sistem produksi. Password demo berada di bundle. Pemeriksaan role/permission di UI hanya simulasi tampilan.

Jangan mengklaim aplikasi aman karena menu disembunyikan berdasarkan role.

---

## 11. Theme and Design System Implementation

Ikuti DESIGN.

### 11.1. Foundation

Token:

- Background.
- Foreground.
- Primary.
- Secondary.
- Muted.
- Accent.
- Border.
- Input.
- Ring.
- Card.
- Sidebar.
- Chart palette.

Hindari hardcoded color.

### 11.2. Modes

- Light.
- Dark.
- System.
- Custom appearance (bukan mode).

Gunakan `next-themes`. Konfigurasi saat ini:

- `attribute="class"`.
- `defaultTheme="system"`.
- `enableSystem`.
- `disableTransitionOnChange`.
- Hotkey `D` untuk toggle light/dark, diabaikan saat mengetik.

Pastikan tidak ada hydration mismatch.

### 11.3. Appearance Customization

Area:

- Accent color.
- Theme preset.
- Sidebar.
- Typography.
- Surface.
- Chart palette.
- Density.
- Radius.

Gunakan centralized theme configuration. Jangan menyimpan konfigurasi theme terpisah di setiap komponen.

### 11.4. Sidebar

- Expanded.
- Collapsed.
- Icon-only.
- Floating.
- Mobile navigation.
- Navigation grouping.
- Active navigation.
- User preference.

Status sidebar dikelola konsisten melalui UI state.

### 11.5. Accessibility

- Kontras teks.
- Focus indicator.
- Keyboard navigation.
- Icon-only accessible label.
- Theme tidak menghilangkan informasi.
- Usable saat zoom.

Target WCAG 2.2 AA.

---

## 12. Data Table Development

Gunakan TanStack Table 9.3.1 (`useTable` + `tableFeatures`), bukan API v8.

File:

- `components/data-table/data-table.tsx`.
- `components/data-table/data-table-pagination.tsx`.
- `components/data-table/data-table-column-header.tsx`.
- `components/data-table/data-table-bulk-bar.tsx`.

Fitur Phase 7:

- Server-side manual pagination, sorting, filtering.
- Row selection.
- Bulk action.
- Row action.
- Empty, no-result, loading, error state.
- Mobile card list melalui `mobileRow`.
- Pagination fixed 10.
- Sorting name, email, status, createdAt, updatedAt untuk users.
- Sorting name, createdAt, updatedAt untuk roles.

Phase 9:

- Column visibility, resizing, reordering.
- Faceted filter.
- CSV export.
- Client-side mode.
- Confirmable bulk delete.

### 12.1. Rules

1. Pisahkan table configuration dari page component.
2. Definisikan column type eksplisit dengan `DataTableColumn<T>`.
3. Jangan memakai `useReactTable` v8.
4. Gunakan `manualPagination`, `manualSorting`, dan `rowCount` dari `PaginatedResult.total`.
5. State pagination, sorting, dan selection controlled oleh parent.
6. Reset `pageIndex` ke 0 saat search, filter, atau sort berubah.
7. Reset selection saat query berubah.
8. `getRowId` wajib memakai ID domain yang stabil.
9. Mobile memakai `mobileRow`; desktop table disembunyikan di bawah `md`.
10. Bulk action memiliki confirmation untuk suspend.
11. Destructive operation memberi feedback dan alasan conflict.

Jangan membangun logic table manual jika TanStack Table menyediakan.

---

## 13. Forms and Validation

Gunakan React Hook Form 7.93.0 + `@hookform/resolvers` 7.0.13 + Zod 4.

File: `components/ui/form.tsx`.

### 13.1. Form Standards

- Label visible dan terhubung ke field.
- Validation schema Zod.
- `zodResolver`.
- Mode `onTouched`.
- `noValidate`.
- Error message inline dengan `aria-describedby`.
- Root error memakai `setError("root", ...)`.
- Loading state dan disabled saat submit.
- Success feedback.
- Error feedback.
- Server error tidak menghapus input.

### 13.2. Workflow

```text
User Input
    ↓
React Hook Form
    ↓
Zod schema
    ↓
Service mutation
    ↓
Toast / field error
```

### 13.3. Select Field

- Gunakan `FormField` + `Controller`.
- Gunakan `FormSelectTrigger` dari `components/ui/form.tsx`.
- Jangan memakai `FormControl` untuk Select root karena Base UI Select tidak merender elemen DOM tunggal.
- Trigger menampilkan label pilihan, bukan ID mentah.

### 13.4. Role Key

- Built-in key berasal dari `ROLE_KEYS`.
- Custom role memakai `custom_<slug>`.
- `generateCustomRoleKey(name)` melakukan normalisasi.
- `ensureUniqueRoleKey(base, existing)` menambahkan `_2`, `_3`, dan seterusnya.
- Key immutable setelah dibuat.
- Jangan meminta user mengetik key.

### 13.5. Local Storage Contracts

Workspace settings:

- Key: `uad-workspace-settings-v1`.
- Payload: `{ version: 1, data: WorkspaceSettings }`.
- Invalid payload dihapus dan fallback ke defaults.

Notification preferences:

- Key: `uad-notification-preferences-v1`.
- Payload: `{ version: 1, users: Record<string, NotificationPreferences> }`.
- Per user ID.
- Invalid entry fallback ke defaults.

Aturan:

- Jangan mengubah `APP_CONFIG` dari settings UI.
- Settings dan preferences tidak masuk MockDatabase.
- Save failure menghasilkan `STORAGE_ERROR`.
- Jangan mengklaim settings memfilter fixture notification.

### 13.6. Destructive Actions

- Delete file, delete user/role, suspend user, bulk suspend, dan close ticket memakai confirmation.
- Jelaskan dampak dan constraint sebelum konfirmasi.
- Conflict menampilkan alasan yang bisa dibaca.
- Super Admin, demo users, dan closed ticket bersifat protected/terminal.

### 13.7. Advanced Module Workflow

- Analytics: `AnalyticsService` membaca `DashboardService`; jangan menduplikasi metric math.
- Reports: fixture read-only + `ReportService`; CSV memakai `lib/utils/csv.ts`.
- Files: metadata masuk MockDatabase; binary tidak. Upload memakai validasi 5 MB dan allowlist.
- Billing: fixture read-only. Plan/payment dialog tidak mengubah data.
- Audit: filter repository; IP memakai `getMockIpAddress`.
- Support: create/reply/status menulis MockDatabase dan audit. Permission `support.create`/`support.update`.
- QA preview state: `?state=empty` dan `?state=error` untuk list view.
- Mutation file/support menulis audit best-effort tanpa actor notification.

---

## 14. State Management

| State               | Solution                                    |
| ------------------- | ------------------------------------------- |
| Component state     | React `useState`                            |
| Complex local state | React `useReducer`                          |
| Global UI state     | Zustand                                     |
| Form state          | React Hook Form                             |
| URL state           | Search params / route params                |
| Server data         | Repository + service                        |
| Theme state         | next-themes + centralized appearance config |

### 14.1. Zustand

Untuk:

- Sidebar.
- Command palette.
- Global UI preference.
- Active dashboard configuration.
- UI-level setting.

Jangan menyimpan seluruh data aplikasi di Zustand.

### 14.2. State Separation

Hindari:

- Data user sama di beberapa store.
- Menyalin server data ke Zustand.
- Menyimpan derived state yang bisa dihitung.
- Form state di Zustand dan React Hook Form sekaligus.

---

## 15. Routing and Navigation

Gunakan App Router. Route map kanonik ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §6.

### 15.1. Route Organization

```text
app/
├── (auth)/
└── (dashboard)/
```

Gunakan route group untuk layout tanpa menambah URL.

### 15.2. Navigation Rules

- Navigation dari registry.
- Active state mengikuti route.
- Disabled module tidak tampil sebagai fitur aktif.
- Permission navigation hanya simulasi UI.
- Hindari hardcode menu di banyak komponen.

### 15.3. Route Protection

Mock-first: guard untuk simulasi UX.

Production: proteksi route dan authorization di server.

### 15.4. Next.js 16

- `params`/`searchParams` async.
- `proxy.ts` untuk request proxy.
- Jangan memakai `middleware.ts` untuk kode baru.
- Turbopack default.

---

## 16. Component Development Standards

### 16.1. Guidelines

Komponen:

- Tanggung jawab jelas.
- Props terdefinisi.
- Tidak memuat business logic tidak relevan.
- Memakai UI primitive.
- Mendukung accessibility.
- Responsive sesuai kebutuhan.

### 16.2. Naming

| Item          | Convention        | Example               |
| ------------- | ----------------- | --------------------- |
| Component     | PascalCase        | `UserDataTable`       |
| Hook          | camelCase + `use` | `useUsers`            |
| Function      | camelCase         | `getUserById`         |
| Interface     | PascalCase        | `UserRepository`      |
| Type          | PascalCase        | `UserStatus`          |
| Constant      | UPPER_SNAKE_CASE  | `DEFAULT_PAGE_SIZE`   |
| File komponen | kebab-case        | `user-data-table.tsx` |
| Utility       | kebab-case        | `format-currency.ts`  |

### 16.3. TypeScript

Wajib:

- Strict.
- Explicit type pada public contract.
- Typed props.
- Typed return service/repository.
- Typed configuration.
- Narrowing union.

Dilarang:

- `any` tanpa alasan.
- `@ts-ignore` untuk menutupi error.
- Type assertion berlebihan.
- `unknown` tanpa narrowing.
- Menonaktifkan strict.

### 16.4. React and Next.js

- Server Components default.
- `"use client"` hanya jika perlu.
- Jangan akses `window`, `document`, `localStorage` saat SSR.
- Hindari fetch berulang tanpa alasan.
- `next/image` untuk image.
- Metadata API Next.js.
- Jangan seluruh aplikasi dalam satu Client Component.

---

## 17. Git Workflow

### 17.1. Branch

- `main`.
- `feature/<feature-name>`.
- `fix/<issue-name>`.
- `docs/<document-name>`.
- `refactor/<scope-name>`.

```bash
git switch main
git pull origin main
git switch -c feature/user-management
```

### 17.2. Conventional Commits

```text
<type>(<scope>): <description>
```

| Type       | Purpose       |
| ---------- | ------------- |
| `feat`     | Fitur baru    |
| `fix`      | Perbaikan bug |
| `docs`     | Dokumentasi   |
| `style`    | Formatting    |
| `refactor` | Refactoring   |
| `test`     | Test          |
| `chore`    | Maintenance   |
| `perf`     | Performance   |

Contoh:

```bash
git commit -m "feat(users): add user management table"
git commit -m "fix(auth): handle invalid demo credentials"
git commit -m "docs(development): update feature workflow"
git commit -m "refactor(theme): centralize appearance tokens"
```

### 17.3. Pull Request

1. Buat feature branch.
2. Implementasi.
3. Jalankan quality gate.
4. Review.
5. Pull request.
6. Perbaiki feedback.
7. Merge setelah disetujui.

Jangan development langsung di `main`, kecuali perubahan administratif yang disepakati.

### 17.4. Checklist

- [ ] Tujuan jelas.
- [ ] Tidak ada perubahan di luar scope.
- [ ] Mengikuti PRD, DESIGN, ARCHITECTURE.
- [ ] Tanpa TypeScript error.
- [ ] Tanpa lint error.
- [ ] Test berhasil.
- [ ] Tidak ada secret.
- [ ] UI responsive.
- [ ] Accessibility.
- [ ] Dokumentasi diperbarui.

---

## 18. Testing Strategy

Status: Vitest tersedia untuk logic test. React Testing Library dan Playwright masih planned. Lihat IMPLEMENTATION_PLAN Phase 2 dan Phase 11.

| Testing     | Purpose               | Tool                  |
| ----------- | --------------------- | --------------------- |
| Unit        | Fungsi/business logic | Vitest                |
| Component   | Rendering/interaksi   | React Testing Library |
| Integration | Hubungan antar-layer  | Vitest                |
| E2E         | Alur pengguna         | Playwright            |

### 18.1. Unit

- Utility.
- Validation schema.
- Service.
- Repository behavior.
- Permission evaluation.
- Data transformation.

### 18.2. Component

- Rendering.
- Interaction.
- Form validation.
- Loading.
- Error.
- Empty.
- Dialog behavior.

### 18.3. Integration

```text
Service
  ↓
Repository
  ↓
Mock Data
  ↓
Expected Result
```

### 18.4. E2E

- Buka aplikasi.
- Login akun demo.
- Navigasi dashboard.
- Buka modul.
- CRUD data demo.
- Ubah appearance.
- Logout.
- Settings.

E2E memverifikasi perilaku, bukan hanya rendering.

### 18.5. Test Data

- Deterministic fixture.
- Test independen.
- Tidak bergantung urutan.
- Reset data saat perlu.

---

## 19. Quality Gates

### 19.1. Current Checks

| Check            | Requirement      | Status    |
| ---------------- | ---------------- | --------- |
| ESLint           | Tanpa lint error | Available |
| TypeScript       | Tanpa type error | Available |
| Production build | Build berhasil   | Available |
| Format check     | Prettier         | Available |
| Unit test        | Logic test       | Available |
| Integration test | Service + mock   | Available |
| Component test   | RTL              | Planned   |
| E2E              | Alur utama       | Planned   |

### 19.2. Commands

```bash
bun run lint
bun run typecheck
bun run test
bun run build
```

Setelah E2E terpasang:

```bash
bun run test:e2e
```

### 19.3. Policy

- Jangan abaikan test gagal.
- Jangan hapus test agar pipeline hijau.
- Jangan tutupi TypeScript error dengan `any`.
- Jangan nonaktifkan ESLint rule tanpa alasan.
- Jika test belum bisa dijalankan, jelaskan.
- Jangan klaim selesai jika pemeriksaan belum dilakukan.

---

## 20. Package Scripts

### 20.1. Current

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "format": "prettier --write \"**/*.{ts,tsx}\"",
    "format:check": "prettier --check \"**/*.{ts,tsx}\"",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

### 20.2. Planned

```json
{
  "scripts": {
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test"
  }
}
```

Jangan mengasumsikan script planned sudah tersedia.

### 20.3. Commands

```bash
bun run dev
bun run build
bun run start
bun run lint
bun run typecheck
bun run format
```

Aplikasi biasanya di `http://localhost:3000`.

---

## 21. Performance and Accessibility

### 21.1. Performance

- Server Components.
- Dynamic import selektif.
- Image optimization.
- Bundle size.
- Component rendering.
- Data fetching.
- Chart rendering.
- Table rendering.
- Client-side JavaScript minimal.

Jangan menjadikan semua komponen Client Components.

Gunakan pagination/strategi data sesuai ukuran dataset.

Lighthouse target mengikuti PRD. Target bukan jaminan otomatis.

### 21.2. Accessibility

- Semantic HTML.
- Keyboard navigation.
- Focus management.
- Accessible label.
- Accessible dialog.
- Form error announcement.
- Contrast.
- Reduced motion.

Target WCAG 2.2 AA.

---

## 22. Troubleshooting

### 22.1. Dependency Installation

Cek:

- Node.js kompatibel.
- Bun versi benar.
- Lockfile konsisten.
- Peer dependency conflict.

```bash
node --version
bun --version
bun install
```

Jangan langsung hapus `bun.lock`.

### 22.2. TypeScript Error

Cek:

- Import path.
- Interface compatibility.
- Nullable value.
- Union narrowing.
- Server/Client boundary.
- Type definition dependency.

```bash
bun run typecheck
```

### 22.3. Hydration Mismatch

Cek:

- Browser API saat SSR.
- Theme initialization.
- Random value.
- Timestamp tidak konsisten.
- Perbedaan output server/browser.

Jangan memakai `suppressHydrationWarning` sebagai solusi umum.

### 22.4. Theme Not Persisting

Cek:

- `ThemeProvider`.
- next-themes config.
- Theme storage.
- CSS variable.
- Appearance initialization.

### 22.5. Mock Data Not Updating

Cek:

- Repository implementation.
- Mock store.
- Persistence adapter.
- Reset mechanism.
- Cache/state belum diperbarui.

Pastikan semua fitur memakai sumber mock konsisten.

### 22.6. Build Error

```bash
bun run typecheck
bun run lint
bun run build
```

Cek juga:

- Environment variable.
- Server-only dependency.
- Client/Server import.
- Dynamic API.
- Route configuration.

### 22.7. Base UI / shadcn

Cek:

- Komponen dihasilkan dari CLI versi proyek.
- API Base UI (`render`), bukan asumsi Radix (`asChild`).
- `components.json` alias.
- `cn` dari `@/lib/utils`.

---

## 23. Deployment Guide

### 23.1. Pre-deployment

- [ ] Production build berhasil.
- [ ] Environment variable dikonfigurasi.
- [ ] Tidak ada secret.
- [ ] Mock data tidak berisi data pribadi.
- [ ] Demo auth diberi label simulasi.
- [ ] Responsive diperiksa.
- [ ] Error handling diperiksa.
- [ ] E2E alur utama berhasil.

### 23.2. Vercel

1. Push repository.
2. Buka Vercel.
3. Import repository.
4. Pilih framework Next.js.
5. Pastikan package manager terdeteksi sebagai Bun.
6. Atur environment variable.
7. Deploy.
8. Verifikasi.

Dokumentasi:

- Next.js deployment: <https://nextjs.org/docs/app/getting-started/deploying>
- Vercel: <https://vercel.com/docs>

### 23.3. Environment

Masukkan env melalui platform. Jangan unggah `.env.local`.

Gunakan `.env.example` sebagai referensi.

### 23.4. Production Considerations

Deployment frontend tidak otomatis menyediakan:

- Database.
- Real authentication.
- Server-side authorization.
- Persistent multi-user data.
- Payment processing.
- File storage.
- Email delivery.
- Real-time notification.

Fitur tersebut membutuhkan backend/layanan eksternal melalui abstraction layer.

Jangan memakai mock authentication sebagai sistem keamanan production.

---

## 24. AI Coding Agent Guidelines

### 24.1. Before Coding

1. Baca PRD.
2. Baca DESIGN.
3. Baca ARCHITECTURE.
4. Baca DEVELOPMENT.
5. Baca COMPONENTS.
6. Baca IMPLEMENTATION_PLAN.
7. Periksa struktur repo aktual.
8. Identifikasi komponen/utility/dependency yang ada.
9. Tentukan scope.

Jangan mengasumsikan struktur hanya dari dokumen jika repo berbeda.

### 24.2. During Coding

- Ikuti architecture boundary.
- TypeScript strict.
- Hindari `any`.
- Gunakan komponen reusable.
- Ikuti design token.
- Pisahkan data access dari UI.
- Gunakan centralized registry.
- Implementasikan state yang perlu.
- Perhatikan accessibility.
- Tulis test sesuai perubahan.
- Hindari dependency tambahan tanpa kebutuhan.

### 24.3. Before Finishing

1. Periksa file berubah.
2. Jalankan lint.
3. Jalankan typecheck.
4. Jalankan test relevan.
5. Jalankan E2E jika alur utama berubah.
6. Periksa responsive.
7. Pastikan tidak ada import tidak terpakai.
8. Pastikan tidak ada placeholder palsu.
9. Perbarui dokumentasi.

### 24.4. Restrictions

Agent tidak boleh:

- Mengubah arsitektur tanpa persetujuan.
- Mengubah stack utama tanpa alasan.
- Menambahkan backend di luar scope.
- Mengganti mock auth dengan klaim security production.
- Membuat komponen duplikat tanpa cek.
- Mengubah design system tanpa DESIGN.
- Menghapus test untuk menghilangkan kegagalan.
- Mengabaikan error dan melaporkan berhasil.
- Memakai hardcoded data di UI jika seharusnya dari repository.
- Membuat fitur tanpa requirement.

### 24.5. Task Completion Report

```text
## Implementation Summary

### Completed
- ...

### Files Changed
- ...

### Tests
- Lint:
- Typecheck:
- Unit/Component/Integration:
- E2E:

### Notes
- ...

### Known Limitations
- ...
```

Laporkan pemeriksaan yang benar-benar dijalankan.

---

## 25. Definition of Done

### 25.1. Functional

- [ ] Requirement sesuai PRD.
- [ ] Feature berjalan.
- [ ] Loading.
- [ ] Empty.
- [ ] Error.
- [ ] Success feedback.
- [ ] Registry integration.

### 25.2. Architecture

- [ ] Feature-centric.
- [ ] Types dan schema.
- [ ] Repository contract jika memakai data.
- [ ] Service layer jika ada business logic.
- [ ] UI tidak mengakses mock dataset langsung.
- [ ] Dependency direction terjaga.

### 25.3. UI/UX

- [ ] Sesuai DESIGN.
- [ ] Responsive.
- [ ] Theme compatible.
- [ ] Reusable component.
- [ ] Accessibility.
- [ ] Tidak ada inkonsistensi visual signifikan.

### 25.4. Quality

- [ ] ESLint.
- [ ] TypeScript.
- [ ] Unit/component/integration sesuai kebutuhan.
- [ ] E2E alur utama.
- [ ] Tidak ada error penting.

### 25.5. Documentation

- [ ] Dokumentasi diperbarui jika kontrak berubah.
- [ ] Konfigurasi baru dijelaskan.
- [ ] Batasan mock didokumentasikan.
- [ ] Tidak ada dokumentasi bertentangan dengan implementasi.

---

## 26. Development Phases

Phase kanonik ada di [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).

DEVELOPMENT tidak memuat daftar phase terpisah. Setiap perubahan urutan/prioritas dilakukan di IMPLEMENTATION_PLAN.

---

## 27. Final Development Rules

1. Satu Next.js application dengan modular monolith.
2. Feature-centric root-level structure.
3. TypeScript strict.
4. Mock-first dan backend-agnostic.
5. Repository Pattern dan Service Layer.
6. Server Components default.
7. Zustand untuk global UI state.
8. Centralized configuration dan registry.
9. Reusable design system berdasarkan DESIGN.
10. Deterministic mock dataset dan demo account.
11. Standard quality gate.
12. Git feature branch dan Conventional Commits.
13. Documentation-first untuk perubahan arsitektur/kontrak.
14. Deployment frontend bukan kesiapan backend production.

---

## 28. Final Product Development Principle

Universal Admin Dashboard adalah fondasi dashboard reusable untuk berbagai kebutuhan bisnis.

Setiap implementasi tidak hanya menyelesaikan satu halaman/fitur, tetapi menjaga kemampuan aplikasi untuk dikembangkan, dikonfigurasi, dan digunakan kembali.

**Build Once, Reuse Everywhere.**

Dokumen ini diperbarui saat workflow, tooling, atau keputusan implementasi berubah.
