# Phase 5 - Mock Auth & Configuration Technical Specification

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                                                       |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Phase 5 Mock Auth & Configuration Technical Specification                                                                                                                                                                    |
| Produk              | Universal Admin Dashboard                                                                                                                                                                                                    |
| Versi dokumen       | 1.0.0                                                                                                                                                                                                                        |
| Versi produk        | 0.0.1                                                                                                                                                                                                                        |
| Status              | Implemented - Verified                                                                                                                                                                                                       |
| Bahasa              | Indonesia                                                                                                                                                                                                                    |
| Terakhir diperbarui | 2026-12-10                                                                                                                                                                                                                   |
| Phase               | 5 - Mock Auth & Configuration                                                                                                                                                                                                |
| Dokumen terkait     | [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [DESIGN.md](../DESIGN.md), [COMPONENTS.md](../COMPONENTS.md), [phase-4-core-infrastructure.md](./phase-4-core-infrastructure.md) |

Dokumen ini adalah spesifikasi teknis Phase 5. Implementasi tidak boleh menyimpang tanpa memperbarui spec ini dan dokumen terkait.

## Daftar Isi

1. Decision Log
2. Scope & Non-Goals
3. Baseline Codebase
4. Architecture Overview
5. Role Key & Permission Migration
6. Auth Types
7. Session
8. Demo Accounts
9. Auth Repository & Service
10. Auth Provider & Permissions
11. Auth Routes & Pages
12. Auth Layout & Visual Direction
13. Guards
14. Module Registry
15. Navigation Registry
16. AppConfig
17. Dashboard Presets & Widgets
18. UserMenu
19. File Plan
20. Testing
21. Implementation Order
22. Verification & Acceptance
23. Documentation Updates
24. Risks & Trade-offs
25. Implementation Notes
26. Phase 6 Integration Note

---

## 1. Decision Log

| Topik          | Keputusan                                                    |
| -------------- | ------------------------------------------------------------ |
| Session        | localStorage, 8 jam fixed                                    |
| Auth runtime   | Client `AuthProvider`, root layout                           |
| AuthService    | Factory mandiri di `composition/auth.ts`, bukan AppContainer |
| Guard          | Auth guard + module permission guard                         |
| Auth pages     | Login/logout nyata; 8 halaman UI interaktif                  |
| Demo accounts  | 5 akun, password `demo1234`                                  |
| Auditor        | Role fixture ada, tanpa akun login                           |
| Role identity  | `Role.key` typed                                             |
| Permission     | Tambah `settings.read`, total 23                             |
| Forms          | React state + Zod                                            |
| Navigation     | Module registry sumber, navigation diturunkan                |
| AppConfig      | Static, semua module enabled                                 |
| Default preset | `general-business`                                           |
| Preset/widget  | Definisi typed, 6 preset, 10 widget generik                  |
| UserMenu       | Session-aware, Sign out, Switch demo account                 |
| Redirect       | Safe `next` param, fallback `/dashboard`                     |
| Guard loading  | Blocking full-screen loader                                  |
| Visual         | Split-screen auth layout                                     |
| Test           | Vitest unit/integration + manual browser, tanpa RTL          |

---

## 2. Scope & Non-Goals

### 2.1. Scope

- `features/auth` types, schemas, repository, service.
- Session localStorage 8 jam.
- Root `AuthProvider`.
- Login dan logout.
- 9 halaman auth.
- 5 demo akun.
- Auth guard dan module permission guard.
- Permission helpers.
- Permission-aware navigation.
- `PermissionGate`.
- Module registry sebagai sumber navigasi.
- Navigation filtering berdasarkan enabled dan permission.
- `AppConfig`.
- `DashboardPreset` dan `WidgetDefinition` definitions.
- 6 dashboard preset.
- 10 widget generik.
- UserMenu session-aware.
- Unit dan integration test.
- Dokumentasi kontrak auth dan config.

### 2.2. Non-Goals

- Auth backend nyata.
- Password hashing.
- JWT, token, refresh token.
- Email delivery.
- TOTP nyata.
- OAuth.
- MFA enforcement pada login.
- User registration nyata.
- User/role CRUD UI.
- Settings UI.
- Dashboard widget renderer, chart, dan mock analytics.
- AppConfig runtime editor.
- Module dynamic loading.
- Plugin system.
- Multi-tenant.
- RTL, component test, Playwright.
- Server-side security enforcement.

---

## 3. Baseline Codebase

| Item            | Kondisi                                          |
| --------------- | ------------------------------------------------ |
| Shell           | Phase 3, publik, sidebar 4 mode, topbar, palette |
| Data layer      | Phase 4, mock database 4 domain                  |
| Users fixture   | 50 user, ID `usr_0001` - `usr_0050`              |
| Roles fixture   | 6 role, ID `role_0001` - `role_0006`             |
| Permission      | 22 permission                                    |
| Auth            | Belum ada                                        |
| Session         | Belum ada                                        |
| Route guard     | Belum ada                                        |
| UserMenu        | Statis Alex Super Admin                          |
| Navigation      | Registry statis, semua item tampil               |
| Module registry | Belum ada                                        |
| Preset/widget   | Belum ada                                        |
| AppConfig       | Belum ada                                        |
| Test            | Vitest, 99 unit/integration                      |

Aturan baseline:

- Phase 4 mock data dan provider dipertahankan.
- `CompositionProvider` tetap di dashboard layout.
- Tidak menambah dependency baru.
- Tidak memakai RHF.
- Tidak menambah UI shell di luar auth pages dan UserMenu.
- Tidak mengubah visual Phase 3 selain UserMenu dan navigation filtering.

---

## 4. Architecture Overview

### 4.1. Runtime Composition

```text
app/layout.tsx
└── ThemeProvider
    └── AuthProvider
        ├── Toaster
        └── children
            ├── app/(auth)/layout.tsx
            │   └── AuthPageGuard
            │       └── AuthLayout
            │
            └── app/(dashboard)/layout.tsx
                └── AuthGuard
                    └── ModuleAccessGuard
                        └── CompositionProvider
                            └── AppShell
```

Aturan:

- `AuthProvider` berada di root layout.
- `CompositionProvider` Phase 4 tetap di dashboard layout.
- Auth pages tidak memakai app shell.
- Auth pages dan dashboard memakai instance AuthProvider yang sama.
- AuthService tidak bergantung pada MockDatabase dashboard.
- Session hanya menyimpan data auth, bukan password.

### 4.2. Auth Flow

```text
Login form
  -> AuthService.login()
  -> AuthRepository.login()
  -> Demo account + user fixture + role fixture
  -> AuthUser
  -> AuthSession (8 jam)
  -> LocalStorageAuthSessionStore
  -> AuthProvider state
  -> redirect safe next
```

Restore:

```text
App mount
  -> AuthProvider.restore()
  -> session store load
  -> Zod validation
  -> expiry check
  -> authenticated / expired / invalid / anonymous
```

### 4.3. Permission Flow

```text
Module registry
  -> requiredPermissions
  -> AuthUser.permissions
  -> hasAllPermissions()
  -> authorized navigation
  -> ModuleAccessGuard
  -> PermissionGate
```

Permission frontend hanya mengatur tampilan dan akses UI. Bukan security boundary.

---

## 5. Role Key & Permission Migration

### 5.1. Role Key

Phase 4 Role belum punya identifier stabil untuk permission helper. Phase 5 menambahkan:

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

Fixture mapping:

| ID          | Key           | Name        |
| ----------- | ------------- | ----------- |
| `role_0001` | `super_admin` | Super Admin |
| `role_0002` | `admin`       | Admin       |
| `role_0003` | `manager`     | Manager     |
| `role_0004` | `staff`       | Staff       |
| `role_0005` | `viewer`      | Viewer      |
| `role_0006` | `auditor`     | Auditor     |

Schema:

- `roleKeySchema = z.enum([...])`.
- `roleSchema` menambahkan `key`.
- `createRoleSchema` menerima `key`.
- `updateRoleSchema` menerima `key` opsional.
- Role name dan key unik.

Migration Phase 4:

- Update `features/roles/types/role.types.ts`.
- Update `features/roles/schemas/role.schema.ts`.
- Update `infrastructure/mock/datasets/roles.mock.ts`.
- Update Phase 4 fixture/schema tests.
- Update `RoleService` uniqueness checks untuk key jika diperlukan.
- Update ARCHITECTURE dan COMPONENTS.

### 5.2. Settings Permission

Tambah permission:

```ts
"settings.read"
```

Total permission menjadi 25 setelah Phase 8 menambahkan `support.create` dan `support.update`.

Full catalog:

```ts
export const PERMISSIONS = [
  "dashboard.read",
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
  "roles.read",
  "roles.create",
  "roles.update",
  "roles.delete",
  "analytics.read",
  "reports.read",
  "reports.export",
  "files.read",
  "files.upload",
  "files.delete",
  "billing.read",
  "audit_logs.read",
  "support.read",
  "notifications.read",
  "notifications.update",
  "notifications.delete",
  "settings.read",
  "settings.update",
] as const
```

Aturan:

- `settings.read` mengatur akses nav dan halaman Settings.
- `settings.update` mengatur aksi perubahan.
- Semua role mendapat `settings.read` agar halaman personal settings tetap dapat dibuka.
- `settings.update` tetap hanya role yang berwenang.

Role matrix final:

| Role        | Permission                                                                                                                                                                                                                                        |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Super Admin | Semua 25 permission                                                                                                                                                                                                                               |
| Admin       | Semua kecuali `roles.delete`                                                                                                                                                                                                                      |
| Manager     | `dashboard.read`, `users.read`, `users.update`, `roles.read`, `analytics.read`, `reports.read`, `reports.export`, `files.read`, `notifications.read`, `notifications.update`, `support.read`, `support.create`, `support.update`, `settings.read` |
| Staff       | `dashboard.read`, `users.read`, `files.read`, `files.upload`, `notifications.read`, `notifications.update`, `support.read`, `support.create`, `support.update`, `settings.read`                                                                   |
| Viewer      | `dashboard.read`, `users.read`, `analytics.read`, `reports.read`, `files.read`, `billing.read`, `audit_logs.read`, `support.read`, `notifications.read`, `settings.read`                                                                          |
| Auditor     | `dashboard.read`, `users.read`, `reports.read`, `audit_logs.read`, `settings.read`                                                                                                                                                                |

Fixture and test updates:

- Permission count 22 menjadi 23 pada Phase 5, lalu 25 pada Phase 8.
- Role fixture key.
- Auditor permissions.
- Phase 4 tests yang mengunci jumlah permission harus diperbarui.
- `PERMISSIONS` tetap typed tuple.

---

## 6. Auth Types

File: `features/auth/types/auth.types.ts`

```ts
import type { Permission, RoleKey } from "@/features/roles"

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

export interface LoginCredentials {
  email: string
  password: string
}

export type AuthRestoreResult =
  | { status: "authenticated"; session: AuthSession }
  | { status: "expired" }
  | { status: "invalid" }
  | { status: "anonymous" }
```

Aturan:

- `roles` array disiapkan untuk multi-role, walau fixture saat ini satu role.
- `roleLabel` untuk tampilan UserMenu.
- `permissions` berasal dari role.
- Tidak ada password atau token di AuthUser.
- `AuthSession` menyimpan AuthUser lengkap agar restore tidak perlu query data layer.
- Session tidak menyimpan permission terpisah dari user.

---

## 7. Session

### 7.1. Storage

- Key: `uad-auth-session-v1`.
- Lokasi: localStorage.
- Umur: 8 jam fixed.
- Tidak ada Remember me.
- Tidak ada refresh token.
- Password tidak disimpan.
- Session lintas tab disinkronkan lewat event `storage`.

Payload:

```ts
{
  version: 1,
  user: AuthUser,
  issuedAt: ISO,
  expiresAt: ISO
}
```

### 7.2. Schema

File: `features/auth/schemas/auth-session.schema.ts`

- `authUserSchema` strict.
- `authSessionSchema` strict.
- `expiresAt` dan `issuedAt` memakai `z.iso.datetime()`.
- Permission memakai `z.enum(PERMISSIONS)`.
- Role key memakai `z.enum(ROLE_KEYS)`.

### 7.3. Session Store

Contract: `features/auth/repositories/auth-session.store.ts`

Implementation: `infrastructure/auth/local-storage-auth-session.ts`

```ts
export interface AuthSessionStore {
  load(): AuthSession | null
  save(session: AuthSession): void
  clear(): void
}
```

Aturan:

- Menerima `StorageLike` opsional untuk test.
- Payload invalid dihapus.
- Save failure menghasilkan `AppError` `STORAGE_ERROR`.
- Tidak menyimpan password.
- Tidak ada cookie.

### 7.4. Expiry

- `AuthService` memakai `Clock`.
- Session valid jika `expiresAt > clock.now()`.
- Expired session dihapus.
- Status restore menjadi `expired`.
- AuthGuard mengarahkan ke `/session-expired?next=...`.
- Session yang invalid schema dihapus dan menghasilkan status `invalid`.
- Invalid session diarahkan ke `/unauthorized`.
- Session expiry dicek saat restore dan saat AuthProvider menerima storage event.

---

## 8. Demo Accounts

File: `infrastructure/mock/accounts/demo-accounts.ts`

```ts
export interface DemoAccount {
  id: string
  name: string
  email: string
  password: "demo1234"
  userId: string
  roleKey: RoleKey
  description: string
}
```

Accounts:

| Account          | Email               | User       | Role          |
| ---------------- | ------------------- | ---------- | ------------- |
| Alex Super Admin | `alex@example.com`  | `usr_0001` | `super_admin` |
| Adam Admin       | `adam@example.com`  | `usr_0002` | `admin`       |
| Sarah Manager    | `sarah@example.com` | `usr_0003` | `manager`     |
| John Staff       | `john@example.com`  | `usr_0004` | `staff`       |
| Guest Viewer     | `guest@example.com` | `usr_0005` | `viewer`      |

Aturan:

- Password sama: `demo1234`.
- Password ditampilkan di login page.
- Akun demo tidak menyimpan credential produksi.
- Auditor tidak punya akun login.
- User ID harus ada di users fixture.
- Role key harus cocok dengan role user fixture.
- Test memvalidasi mapping ini.
- Password tidak pernah masuk AuthUser atau AuthSession.

---

## 9. Auth Repository & Service

### 9.1. Repository Contract

File: `features/auth/repositories/auth.repository.ts`

```ts
export interface AuthRepository {
  login(email: string, password: string): Promise<AuthUser>
}
```

Aturan:

- Email dinormalisasi lowercase.
- Password dicocokkan exact.
- Credential invalid menghasilkan `AppError` `UNAUTHORIZED` dengan pesan generik.
- Repository resolve user fixture dan role fixture.
- AuthUser permissions berasal dari role.
- Repository tidak mengelola session.

### 9.2. Mock Repository

File: `infrastructure/repositories/mock/auth.mock-repository.ts`

- Memakai `DEMO_ACCOUNTS`.
- Memakai `createUsersFixture()` dan `createRolesFixture()`.
- Mencari user berdasarkan `userId`.
- Mencari role berdasarkan `user.roleId`.
- Menghasilkan `AuthUser`.
- Tidak memakai MockDatabase yang bisa berubah.
- Perubahan user/role dari modul admin tidak otomatis mengubah session aktif. Login ulang diperlukan.
- Fixture bersifat deterministik.

### 9.3. AuthService

File: `features/auth/services/auth.service.ts`

```ts
export class AuthService {
  constructor(
    private readonly repository: AuthRepository,
    private readonly sessionStore: AuthSessionStore,
    private readonly clock: Clock
  ) {}

  async login(credentials: LoginCredentials): Promise<AuthSession>
  restore(): AuthRestoreResult
  logout(): void
  getSession(): AuthSession | null
}
```

Behavior login:

1. Validate credentials dengan `loginSchema`.
2. Panggil repository.
3. Buat session `issuedAt` dan `expiresAt` dari clock.
4. Simpan session.
5. Return session.

Behavior restore:

1. Load session.
2. Jika null, status `anonymous`.
3. Parse schema.
4. Jika invalid, clear, status `invalid`.
5. Jika expired, clear, status `expired`.
6. Return `authenticated`.

Behavior logout:

1. Clear session store.
2. Status menjadi `anonymous` di provider.

### 9.4. Auth Factory

File: `composition/auth.ts`

```ts
export function createAuthService(): AuthService
```

- Membuat `MockAuthRepository`.
- Membuat `LocalStorageAuthSessionStore`.
- Memakai `systemClock`.
- Dipakai AuthProvider.
- Tidak masuk AppContainer.
- Test membuat AuthService dengan repository/store/clock palsu.

---

## 10. Auth Provider & Permissions

### 10.1. AuthProvider

File: `features/auth/providers/auth-provider.tsx`

```tsx
"use client"

export function AuthProvider({ children }: { children: React.ReactNode })
```

Context:

```ts
interface AuthContextValue {
  user: AuthUser | null
  session: AuthSession | null
  status: AuthStatus
  isLoading: boolean
  login: (credentials: LoginCredentials) => Promise<AuthSession>
  logout: () => void
  refresh: () => void
}
```

Behavior:

- Service dibuat sekali dengan `React.useState`.
- Restore session pada mount.
- `status` awal `loading`.
- Setelah restore, status menjadi `authenticated`, `anonymous`, `expired`, atau `invalid`.
- `login` memperbarui state.
- `logout` clear dan state anonymous.
- Listener `storage` untuk key session.
- Tidak memakai Zustand.
- Tidak menyimpan password.

Root layout:

```tsx
<ThemeProvider>
  <AuthProvider>
    <Toaster position="bottom-right" closeButton />
    {children}
  </AuthProvider>
</ThemeProvider>
```

### 10.2. useAuth

File: `features/auth/hooks/use-auth.ts` atau export dari provider.

- Throw jika di luar AuthProvider.
- Mengembalikan AuthContextValue.

### 10.3. Permission Helpers

File: `features/auth/utils/permissions.ts`

```ts
export function can(user: AuthUser | null, permission: Permission): boolean
export function hasRole(user: AuthUser | null, role: RoleKey): boolean
export function hasAnyRole(
  user: AuthUser | null,
  roles: readonly RoleKey[]
): boolean
export function hasAllPermissions(
  user: AuthUser | null,
  permissions: readonly Permission[]
): boolean
```

Aturan:

- Null user menghasilkan false.
- Tidak mengakses React.
- Testable pure functions.
- Permission check hanya UI.

### 10.4. usePermissions

File: `features/auth/hooks/use-permissions.ts`

```ts
const { can, hasRole, hasAnyRole, hasAllPermissions } = usePermissions()
```

- Bound ke user aktif.
- `useAuth` di dalamnya.
- Tidak menduplikasi logic.

### 10.5. PermissionGate

File: `features/auth/components/permission-gate.tsx`

```tsx
<PermissionGate permission="users.create" fallback={null}>
  ...
</PermissionGate>
```

Aturan:

- Render children jika permission terpenuhi.
- Render fallback jika tidak.
- Bisa menerima array dan `requireAll` default true.
- Bukan security boundary.

---

## 11. Auth Routes & Pages

### 11.1. Route Group

```text
app/(auth)/
├── layout.tsx
├── login/page.tsx
├── register/page.tsx
├── forgot-password/page.tsx
├── reset-password/page.tsx
├── verify-email/page.tsx
├── two-factor/page.tsx
├── session-expired/page.tsx
├── unauthorized/page.tsx
└── access-denied/page.tsx
```

Auth pages tidak memakai AppShell.

### 11.2. Login

- Email dan password.
- Demo account list 5 akun.
- Password demo ditampilkan.
- Klik akun mengisi email dan password.
- Submit memakai AuthService.
- Error invalid credentials generik.
- Loading state pada tombol.
- Redirect safe `next` atau `/dashboard`.
- Tidak menyimpan password di localStorage.
- Demo account list memakai role badge dan deskripsi singkat.

### 11.3. Register

- Form nama, email, password, confirm password.
- Zod validation.
- Submit tidak membuat akun.
- Success/notice state:
  - "Demo registration is disabled. Use a demo account to sign in."
- CTA ke `/login`.
- Tidak membuat session.
- Tidak mengklaim email verification terkirim.

### 11.4. Forgot Password

- Form email.
- Zod validation.
- Submit menampilkan notice bahwa reset link tidak dikirim pada demo.
- Tidak memanggil API.
- CTA kembali ke login.

### 11.5. Reset Password

- Password dan confirm password.
- Zod validation.
- Submit menampilkan success state simulasi.
- Tidak mengubah password demo.
- CTA kembali ke login.

### 11.6. Verify Email

- Form kode 6 digit.
- Zod validation.
- Submit menampilkan success state simulasi.
- Tidak mengirim email.
- CTA ke login/dashboard.

### 11.7. Two-Factor

- Form kode 6 digit.
- Kode demo `123456` ditampilkan.
- Kode salah menampilkan error.
- Kode benar menampilkan success state.
- Tidak mengubah session.
- Tidak menjadi syarat login.

### 11.8. Session Expired

- State panel.
- Penjelasan session 8 jam berakhir.
- CTA Sign in.
- `next` diteruskan ke login jika ada.
- Dapat diakses saat status expired atau anonymous.

### 11.9. Unauthorized

- State panel untuk session invalid.
- CTA Sign in.
- Tidak menampilkan stack trace.
- Dapat diakses saat status invalid atau anonymous.

### 11.10. Access Denied

- State panel untuk permission/module disabled.
- Menampilkan dari modul yang diminta jika tersedia.
- CTA Back to dashboard.
- CTA Sign out.
- Dapat diakses user authenticated.
- Tidak membocorkan detail internal.

### 11.11. AuthPageGuard

- Jika status authenticated dan path termasuk login/register/forgot/reset/verify/two-factor, redirect ke safe `next` jika ada, fallback `/dashboard`.
- `session-expired`, `unauthorized`, dan `access-denied` tetap dapat diakses.
- Saat loading, render blocking auth loader.
- Guard tidak merender auth form sebelum status diketahui.

---

## 12. Auth Layout & Visual Direction

### 12.1. AuthLayout

File: `features/auth/components/auth-layout.tsx`

Split-screen editorial:

```text
Desktop
┌─────────────────────────────┬─────────────────────────────┐
│ Brand panel                 │ Form panel                   │
│ - Brand mark                │ - Page title                 │
│ - Large statement           │ - Description                │
│ - 5 demo role rows          │ - Form                       │
│ - Demo note                 │ - Secondary actions          │
└─────────────────────────────┴─────────────────────────────┘

Mobile
┌─────────────────────────────┐
│ Compact brand header        │
├─────────────────────────────┤
│ Form panel                  │
└─────────────────────────────┘
```

Aturan visual:

- Layout memakai token tema.
- Brand panel `bg-muted/30`.
- Form panel `bg-background`.
- Divider vertikal tipis.
- Tipografi besar dan tegas.
- Tidak memakai gradient dekoratif, blob, atau ilustrasi generik.
- Tidak memakai foto stok.
- Tidak memakai card bertumpuk.
- Demo role rows memakai role label dan nama akun.
- Form panel maksimal `max-w-md`.
- Mobile 320px tidak overflow.
- Focus ring terlihat.
- Error memakai `role="alert"`.
- Tombol loading memiliki accessible name.
- Password field memiliki show/hide button dengan `aria-label`.

### 12.2. Page Hierarchy

- Satu `h1` per auth page.
- Form labels visible.
- Link dan tombol fokus jelas.
- Auth state panels memakai semantic heading.
- `AuthLayout` tidak merender app shell.

### 12.3. Copy

- Gunakan bahasa Inggris untuk UI, konsisten dengan aplikasi.
- Jangan mengklaim email terkirim.
- Jangan mengklaim keamanan produksi.
- Demo account note jelas.
- Tidak memakai buzzword.

---

## 13. Guards

### 13.1. AuthGuard

File: `features/auth/components/auth-guard.tsx`

- Client component.
- Dipakai di dashboard layout.
- Status:
  - `loading`: full-screen loader.
  - `anonymous`: redirect `/login?next=...`.
  - `expired`: redirect `/session-expired?next=...`.
  - `invalid`: redirect `/unauthorized`.
  - `authenticated`: render children.
- Redirect memakai `router.replace`.
- Tidak merender shell sebelum auth selesai.
- `next` adalah pathname saat ini.
- Tidak redirect loop untuk route auth.

### 13.2. ModuleAccessGuard

File: `features/auth/components/module-access-guard.tsx`

- Client component.
- Menentukan module dari pathname via module registry.
- Jika module disabled, redirect `/access-denied?reason=disabled&from=...`.
- Jika required permissions tidak terpenuhi, redirect `/access-denied?from=...`.
- Jika route tidak dikenal, render children agar Next.js menangani 404.
- Tidak memeriksa auth; AuthGuard berada di luar.
- Module permission adalah UI guard, bukan security boundary.

### 13.3. Safe Next

File: `features/auth/utils/safe-next.ts`

```ts
export function getSafeNextPath(value: string | null): string
```

Aturan:

- Hanya path internal yang diawali `/`.
- Tolak `//`, backslash, protocol, dan path auth sendiri.
- Fallback `/dashboard`.
- Test cases untuk open redirect.

### 13.4. Dashboard Layout

```tsx
<AuthGuard>
  <ModuleAccessGuard>
    <CompositionProvider dataSource={serverEnv.DATA_SOURCE}>
      <AppShell>{children}</AppShell>
    </CompositionProvider>
  </ModuleAccessGuard>
</AuthGuard>
```

- CompositionProvider tetap di dashboard layout.
- AuthProvider berada di root.
- Tidak ada perubahan visual shell selain navigation filtering dan UserMenu.

---

## 14. Module Registry

File: `composition/registries/module.registry.ts`

### 14.1. Types

```ts
export type ModuleId =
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

export type ModuleGroupId =
  "overview" | "manage" | "analyze" | "operate" | "system"

export type ModuleIconName =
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

### 14.2. Registry

```ts
export const MODULE_REGISTRY: ModuleConfig[] = [...]
```

Entries:

| Module        | Route            | Permission           | Phase | Enabled |
| ------------- | ---------------- | -------------------- | ----- | ------- |
| dashboard     | `/dashboard`     | `dashboard.read`     | 6     | true    |
| users         | `/users`         | `users.read`         | 7     | true    |
| roles         | `/roles`         | `roles.read`         | 7     | true    |
| analytics     | `/analytics`     | `analytics.read`     | 8     | true    |
| reports       | `/reports`       | `reports.read`       | 8     | true    |
| files         | `/files`         | `files.read`         | 8     | true    |
| billing       | `/billing`       | `billing.read`       | 8     | true    |
| audit-logs    | `/audit-logs`    | `audit_logs.read`    | 8     | true    |
| support       | `/support`       | `support.read`       | 8     | true    |
| notifications | `/notifications` | `notifications.read` | 7     | true    |
| settings      | `/settings`      | `settings.read`      | 7     | true    |

Aturan:

- Semua module enabled di AppConfig default.
- Module registry adalah sumber label, route, icon, group, permission, phase, enabled.
- Module ID unik.
- Route unik.
- Permission valid.
- `getModuleById`, `getModuleByPath`, `getActiveModule`.

---

## 15. Navigation Registry

File: `composition/registries/navigation.registry.ts`

- Menyimpan `NAVIGATION_GROUPS`.
- Menurunkan `NAVIGATION_ITEMS` dari `MODULE_REGISTRY`.
- Menjaga tipe `NavigationItemId`, `NavigationGroupId`, `NavigationIconName` melalui alias.
- Navigation item fields:
  - `id`
  - `label`
  - `href`
  - `icon`
  - `group`
  - `description`
  - `requiredPermissions`
  - `enabled`
  - `phase`
- `getNavigationItemsByGroup`.
- `getNavigationItemById`.
- `getActiveNavigationItem` menerima items.
- `getBreadcrumbs` menerima items.
- `filterNavigationItems` hanya memfilter query, bukan permission.

### 15.1. Authorized Navigation Hook

File: `features/auth/hooks/use-authorized-navigation.ts`

```ts
interface AuthorizedNavigation {
  items: NavigationItem[]
  groups: Array<{ group: NavigationGroup; items: NavigationItem[] }>
}
```

Aturan:

- Filter `enabled`.
- Filter `hasAllPermissions(user, requiredPermissions)`.
- Filter module disabled.
- User null menghasilkan items kosong.
- Dipakai AppShell, SidebarNav, MobileNav, CommandPalette.
- Loading state diblokir AuthGuard sehingga shell tidak render sebelum auth siap.

### 15.2. Navigation Consumers

- `AppShell`: active item dan breadcrumbs dari authorized items.
- `SidebarNav`: item dari authorized navigation.
- `MobileNav`: item dari authorized navigation.
- `CommandPalette`: item dari authorized navigation, lalu filter query.
- Item yang tidak diizinkan tidak muncul di sidebar, drawer, dan command palette.
- Direct URL tetap dicek ModuleAccessGuard.

---

## 16. AppConfig

File: `composition/app.config.ts`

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

Aturan:

- `APP_CONFIG` static.
- `modules` memakai `MODULE_REGISTRY`.
- `dashboardPreset` default `"general-business"`.
- `appearance` memakai `DEFAULT_APPEARANCE`.
- `ThemeConfig` tetap tipe runtime untuk mode next-themes. AppConfig memakai AppearanceConfig karena mode tidak disimpan di static config.
- Validasi Zod di test:
  - Module ID unik.
  - Route unik.
  - Permission valid.
  - Preset ID valid.
  - Tidak ada widget preset yang tidak terdaftar.
- Tidak ada localStorage runtime editor.
- Settings Phase 7 dapat menambahkan editor.

---

## 17. Dashboard Presets & Widgets

### 17.1. Widget Definitions

File: `composition/registries/widget.registry.ts`

```ts
export type WidgetKind =
  | "metric"
  | "line"
  | "area"
  | "bar"
  | "donut"
  | "activity"
  | "table"
  | "progress"
  | "actions"
  | "deadline"

export type WidgetId =
  | "metric-overview"
  | "line-trend"
  | "area-trend"
  | "bar-comparison"
  | "donut-distribution"
  | "activity-feed"
  | "recent-records"
  | "progress-list"
  | "quick-actions"
  | "deadline-list"

export interface WidgetDefinition {
  id: WidgetId
  name: string
  kind: WidgetKind
  defaultSize: "small" | "medium" | "large"
  requiredPermissions?: Permission[]
}
```

Generic widgets:

| ID                   | Kind     | Default size |
| -------------------- | -------- | ------------ |
| `metric-overview`    | metric   | large        |
| `line-trend`         | line     | large        |
| `area-trend`         | area     | large        |
| `bar-comparison`     | bar      | medium       |
| `donut-distribution` | donut    | medium       |
| `activity-feed`      | activity | medium       |
| `recent-records`     | table    | medium       |
| `progress-list`      | progress | medium       |
| `quick-actions`      | actions  | small        |
| `deadline-list`      | deadline | medium       |

Aturan:

- Widget ID unik.
- Permission valid.
- Renderer Phase 6 memakai mapping kind terkontrol.
- Phase 5 tidak merender widget.

### 17.2. Dashboard Preset

```ts
export interface DashboardWidgetConfig {
  widgetId: WidgetId
  title: string
  size: "small" | "medium" | "large"
  order: number
  visible: boolean
}

export interface DashboardPreset {
  id: DashboardPresetId
  name: string
  description: string
  defaultDateRange: string
  widgets: DashboardWidgetConfig[]
}
```

`DashboardPresetId`:

- `general-business`
- `saas`
- `ecommerce`
- `finance`
- `project-management`
- `crm`

Preset composition:

| Preset             | Widgets                                                                            |
| ------------------ | ---------------------------------------------------------------------------------- |
| General Business   | metric-overview, line-trend, activity-feed, recent-records, progress-list          |
| SaaS               | metric-overview, line-trend, donut-distribution, activity-feed, progress-list      |
| E-commerce         | metric-overview, bar-comparison, donut-distribution, recent-records, activity-feed |
| Finance            | metric-overview, area-trend, bar-comparison, recent-records, progress-list         |
| Project Management | metric-overview, progress-list, deadline-list, activity-feed, bar-comparison       |
| CRM                | metric-overview, line-trend, bar-comparison, activity-feed, recent-records         |

Aturan:

- File preset di `composition/presets/`.
- Satu preset aktif dari `APP_CONFIG.dashboardPreset`.
- Tidak ada route per preset.
- Validasi setiap `widgetId` ada di widget registry.
- Tidak ada mock data analytics di Phase 5.
- Phase 6 memakai definitions ini untuk renderer.

---

## 18. UserMenu

File: `components/navigation/user-menu.tsx`

Perubahan:

- Membaca `useAuth`.
- Menampilkan `user.name`, `user.email`, `user.roleLabel`.
- Avatar fallback dari inisial nama.
- `Demo account` badge tetap.
- Account settings link.
- `Sign out` aktif:
  - Memanggil `logout()`.
  - Redirect `/login`.
- `Switch demo account`:
  - Memanggil `logout()`.
  - Redirect `/login`.
- Jika tidak ada user, menu tidak merender trigger.
- Loading state tidak menampilkan menu.
- Tidak ada mock login/logout statis.
- NotificationMenu tetap empty state Phase 5.

---

## 19. File Plan

### 19.1. Create

```text
features/auth/types/auth.types.ts
features/auth/schemas/auth.schema.ts
features/auth/schemas/auth-session.schema.ts
features/auth/repositories/auth.repository.ts
features/auth/repositories/auth-session.store.ts
features/auth/services/auth.service.ts
features/auth/providers/auth-provider.tsx
features/auth/hooks/use-auth.ts
features/auth/hooks/use-permissions.ts
features/auth/hooks/use-authorized-navigation.ts
features/auth/utils/permissions.ts
features/auth/utils/safe-next.ts
features/auth/utils/guard-decisions.ts
features/auth/components/auth-layout.tsx
features/auth/components/auth-page-guard.tsx
features/auth/components/auth-guard.tsx
features/auth/components/module-access-guard.tsx
features/auth/components/permission-gate.tsx
features/auth/components/demo-account-list.tsx
features/auth/components/password-field.tsx
features/auth/components/auth-field.tsx
features/auth/components/auth-form-error.tsx
features/auth/components/auth-loader.tsx
features/auth/components/login-form.tsx
features/auth/components/register-form.tsx
features/auth/components/forgot-password-form.tsx
features/auth/components/reset-password-form.tsx
features/auth/components/verify-email-form.tsx
features/auth/components/two-factor-form.tsx
features/auth/components/auth-state-panel.tsx
features/auth/components/auth-state-views.tsx
features/auth/index.ts

infrastructure/mock/accounts/demo-accounts.ts
infrastructure/auth/local-storage-auth-session.ts
infrastructure/repositories/mock/auth.mock-repository.ts

composition/auth.ts
composition/app.config.ts
composition/registries/module.registry.ts
composition/registries/widget.registry.ts
composition/presets/preset.types.ts
composition/presets/create-preset.ts
composition/presets/general-business.preset.ts
composition/presets/saas.preset.ts
composition/presets/ecommerce.preset.ts
composition/presets/finance.preset.ts
composition/presets/project-management.preset.ts
composition/presets/crm.preset.ts
composition/presets/index.ts

app/(auth)/layout.tsx
app/(auth)/login/page.tsx
app/(auth)/register/page.tsx
app/(auth)/forgot-password/page.tsx
app/(auth)/reset-password/page.tsx
app/(auth)/verify-email/page.tsx
app/(auth)/two-factor/page.tsx
app/(auth)/session-expired/page.tsx
app/(auth)/unauthorized/page.tsx
app/(auth)/access-denied/page.tsx
```

### 19.2. Modify

```text
app/layout.tsx
app/(dashboard)/layout.tsx
features/roles/types/role.types.ts
features/roles/schemas/role.schema.ts
features/roles/index.ts
infrastructure/mock/datasets/roles.mock.ts
composition/registries/navigation.registry.ts
lib/utils/navigation.ts
components/layout/app-shell.tsx
components/layout/sidebar-nav.tsx
components/layout/module-placeholder.tsx
components/navigation/command-palette.tsx
components/navigation/user-menu.tsx
tests/unit/core/schemas.test.ts
tests/integration/core/fixtures.test.ts
tests/integration/core/services.test.ts
tests/integration/core/repositories.test.ts
docs/ARCHITECTURE.md
docs/DESIGN.md
docs/COMPONENTS.md
docs/DEVELOPMENT.md
docs/IMPLEMENTATION_PLAN.md
README.md
```

### 19.3. Not Touched

```text
components/ui
components/theme
app/design-system/page.tsx
app/(dashboard)/*/page.tsx
features/users
features/notifications
features/audit-logs
infrastructure/mock/store
```

---

## 20. Testing

### 20.1. Unit Tests

```text
tests/unit/auth/safe-next.test.ts
tests/unit/auth/permissions.test.ts
tests/unit/auth/auth-schema.test.ts
tests/unit/auth/auth-session-schema.test.ts
tests/unit/config/module-registry.test.ts
tests/unit/config/dashboard-presets.test.ts
tests/unit/config/app-config.test.ts
tests/unit/navigation/authorized-navigation.test.ts
tests/unit/auth/guard-decisions.test.ts
```

Cases:

- Safe next menolak open redirect.
- Permission helpers null, role, any role, all permissions.
- Login/register/reset/verify/2FA schema.
- AuthSession schema valid/invalid/expired.
- Module registry ID/route/permission unik.
- Preset widget IDs terdaftar.
- AppConfig preset valid.
- Authorized navigation untuk 5 role.
- Disabled module filter.
- Staff tidak melihat analytics.
- Auditor melihat dashboard, users, reports, audit logs, settings.
- Viewer read-only menu.
- Command palette source memakai filtered items.

### 20.2. Integration Tests

```text
tests/integration/auth/auth-service.test.ts
tests/integration/auth/auth-navigation.test.ts
```

Session save/load, expiry, invalid payload, and logout cases digabung ke `auth-service.test.ts` karena memakai `AuthService` dan storage palsu yang sama.

Cases:

- Login 5 demo accounts.
- Login invalid email/password.
- AuthUser permissions dari role.
- Session save/load.
- Session expiry 8 jam.
- Invalid session schema.
- Logout clear.
- Cross-tab storage event.
- Role key mapping.
- Navigation filtering per role.
- ModuleAccessGuard pure resolver.
- AuthPageGuard resolver.
- AppConfig validation.

### 20.3. Manual Browser

- Login 5 akun.
- Password demo tampil.
- Demo account card mengisi form.
- Login invalid error.
- Redirect safe next.
- Session bertahan reload.
- Logout.
- Switch demo account.
- Auth pages 9 render.
- Register notice.
- Forgot/reset/verify/2FA success states.
- Session expired.
- Unauthorized.
- Access denied.
- Viewer direct `/analytics` ditolak.
- Sidebar/palette filtering.
- UserMenu session data.
- Mobile 320/375 auth layout.
- Desktop 1440.
- No overflow, no console errors.
- Light/dark.

### 20.4. Quality Gate

```bash
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
```

Tidak ada RTL, component test, atau Playwright baru di Phase 5.

---

## 21. Implementation Order

1. Tambah `Role.key` dan `settings.read`; update fixtures/tests Phase 4.
2. Auth types dan schema.
3. Demo accounts.
4. Auth session store dan schema.
5. Mock auth repository dan AuthService.
6. Auth factory.
7. AuthProvider root.
8. Permission helpers dan hooks.
9. Module registry dan navigation derivation.
10. Authorized navigation hook.
11. AppConfig.
12. Widget registry dan 6 preset.
13. AuthLayout dan 9 halaman.
14. AuthPageGuard, AuthGuard, ModuleAccessGuard.
15. Dashboard layout integration.
16. UserMenu session-aware.
17. Refactor AppShell, SidebarNav, CommandPalette.
18. Tests.
19. Docs.
20. Quality gate dan browser QA.

---

## 22. Verification & Acceptance

### 22.1. Acceptance Mapping

| Phase 5 Task                   | Bukti                                                    |
| ------------------------------ | -------------------------------------------------------- |
| Auth types/schema/repo/service | `features/auth`, `infrastructure/repositories/mock/auth` |
| 9 halaman auth                 | `app/(auth)`                                             |
| 5 demo account                 | `demo-accounts.ts`                                       |
| Mock session                   | `auth-session` + provider                                |
| Login/logout                   | AuthService, AuthProvider, UserMenu                      |
| Route guard client-side        | `AuthGuard`, `ModuleAccessGuard`, `AuthPageGuard`        |
| Permission helper              | `permissions.ts` + tests                                 |
| Permission-aware navigation    | `useAuthorizedNavigation` + sidebar/palette              |
| ModuleConfig registry          | `module.registry.ts`                                     |
| NavigationItem registry        | `navigation.registry.ts`                                 |
| DashboardPreset registry       | `composition/presets`                                    |
| WidgetDefinition registry      | `widget.registry.ts`                                     |
| AppConfig                      | `app.config.ts`                                          |
| ThemeConfig                    | `lib/types/theme.ts` existing                            |
| Disabled module filtering      | registry + hook + guard tests                            |
| Permission filtering           | authorized navigation tests                              |

### 22.2. Acceptance Checklist

- [ ] Login/logout berfungsi.
- [ ] 5 role dapat dipreview.
- [ ] Navigation mengikuti permission.
- [ ] Action UI mengikuti permission.
- [ ] Mock auth tidak diklaim production security.
- [ ] Registry typed dan tervalidasi.
- [ ] Disabled module tidak muncul.
- [ ] 9 halaman auth tersedia.
- [ ] Session 8 jam dan expiry ditangani.
- [ ] Safe next redirect.
- [ ] UserMenu session-aware.
- [ ] Mobile auth layout tidak overflow.
- [ ] Quality gate lulus.

---

## 23. Documentation Updates

| Dokumen                          | Perubahan                                                                  |
| -------------------------------- | -------------------------------------------------------------------------- |
| `ARCHITECTURE.md`                | AuthProvider, Role.key, settings.read, module/navigation source, AppConfig |
| `DESIGN.md`                      | Auth layout split-screen, auth states, responsive rules                    |
| `COMPONENTS.md`                  | Auth components, permission gate, session-aware UserMenu                   |
| `DEVELOPMENT.md`                 | Demo auth, session, safe next, permission/nav workflow                     |
| `IMPLEMENTATION_PLAN.md`         | Phase 5 status, spec link, snapshot, gaps, change log                      |
| `README.md`                      | Phase 5 status, routes, demo credentials, limitations                      |
| `phase-4-core-infrastructure.md` | Integration note untuk Role.key dan settings.read                          |

---

## 24. Risks & Trade-offs

| Risiko                             | Dampak                                              | Mitigasi                                                    |
| ---------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| Client mock auth                   | Bukan security boundary                             | Dokumentasi jelas; backend enforcement Phase 11             |
| Password demo di bundle            | Siapa pun bisa melihat credential demo              | Dinyatakan fiktif; tidak ada data nyata                     |
| localStorage XSS                   | Session dapat dibaca script                         | Mock saja; jangan pakai produksi                            |
| Session stale setelah role berubah | Permission session tidak berubah sampai login ulang | Dokumentasikan; refresh saat login                          |
| 9 halaman auth                     | Scope UI besar                                      | Login utama; 8 halaman memakai AuthLayout dan form reusable |
| Redirect loop                      | Guard auth dan auth page saling redirect            | Safe next; exception route; test resolver                   |
| Navigation refactor                | Sidebar dan palette bisa tidak sinkron              | Module registry sumber, authorized hook tunggal             |
| Preset definitions speculative     | Phase 6 perlu penyesuaian                           | Widget generik reusable, validasi registry                  |
| AppConfig static                   | Perubahan perlu rebuild                             | Settings Phase 7 menambahkan editor jika diperlukan         |
| Module disabled test-only          | Tidak terlihat di UI default                        | Unit/integration test dengan override config                |
| Auth UI split-screen               | Mobile bisa sesak                                   | Brand panel compact, form max-w-md, QA 320                  |

---

## 25. Implementation Notes

Implementasi Phase 5 selesai dan diverifikasi.

- Permission final 23, `Role.key` diterapkan pada types, schema, fixture, dan service uniqueness.
- Auth session memakai key `uad-auth-session-v1`, umur 8 jam, dan restore status `valid|empty|invalid`.
- `AuthSessionStore.load()` mengembalikan `AuthSessionLoadResult` agar sesi invalid dapat dibedakan dari sesi kosong. Ini deviasi kecil dari signature awal yang hanya mengembalikan `AuthSession | null`.
- `RoleKey` dibatasi pada enam role built-in. Role creation di luar katalog menjadi pekerjaan Phase 7 bila diperlukan.
- Guard memakai resolver murni di `features/auth/utils/guard-decisions.ts` agar perilaku redirect dapat diuji tanpa React.
- Navigation, sidebar, drawer, breadcrumb, dan command palette memakai `useAuthorizedNavigation()`.
- Browser QA mencakup 5 akun, 9 auth route, session expiry, invalid session, safe next, direct access denied, 320/390/768/1024/1440, light/dark, dan console error check.

**Verifikasi:** format, lint, typecheck, 136 unit/integration test, production build, dan browser QA lulus.

---

## 26. Phase 6 Integration Note

Phase 6 mengubah preset contract yang diperkenalkan Phase 5:

- `defaultDateRange: string` diganti `defaultRange: 7 | 14 | 30 | 90`.
- `DashboardWidgetConfig` mendapat `description?`.
- `DashboardPreset` mendapat `metrics`, `charts`, `recordView?`, dan `quickActions?`.
- General Business mendapat widget keenam `quick-actions`.
- Preset preview memakai localStorage `uad-dashboard-preset-v1`.
- Recharts 3.11.3 dan `react-is` 19.3.1 ditambahkan.

Phase 5 auth, session, permission, guard, dan navigation tidak berubah.

**Catatan Phase 7:** `RoleKey` mendukung custom key `custom_<slug>`, `authUserSchema` memakai `roleKeySchema`, dan `AuthService.updateSessionUser` menyinkronkan name/email/avatar ke session aktif. Login demo tetap memakai fixture 5 akun; custom role tidak memiliki akun login.

**Status spec:** Implemented - Verified.
