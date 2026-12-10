# Phase 7 - Core Modules Technical Specification

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Phase 7 Core Modules Technical Specification                                                                                                                                                                                                                |
| Produk              | Universal Admin Dashboard                                                                                                                                                                                                                                   |
| Versi dokumen       | 1.0.0                                                                                                                                                                                                                                                       |
| Versi produk        | 0.0.1                                                                                                                                                                                                                                                       |
| Status              | Implemented - Verified                                                                                                                                                                                                                                      |
| Bahasa              | Indonesia                                                                                                                                                                                                                                                   |
| Terakhir diperbarui | 2026-12-10                                                                                                                                                                                                                                                  |
| Phase               | 7 - Core Modules                                                                                                                                                                                                                                            |
| Dokumen terkait     | [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [DESIGN.md](../DESIGN.md), [COMPONENTS.md](../COMPONENTS.md), [DEVELOPMENT.md](../DEVELOPMENT.md), [phase-6-dashboard-system.md](./phase-6-dashboard-system.md) |

Dokumen ini adalah spesifikasi teknis Phase 7. Implementasi tidak boleh menyimpang tanpa memperbarui spec ini dan dokumen terkait.

## Daftar Isi

1. Decision Log
2. Scope & Non-Goals
3. Baseline Codebase
4. Architecture Overview
5. Foundation: DataTable & Forms
6. Role Key & Auth Coherence
7. Users Module
8. Roles & Permissions Module
9. Profile & Session Sync
10. Settings
11. Notifications
12. Audit & Notification Side Effects
13. Routes, Navigation & Permissions
14. State & Feedback
15. Visual, Responsive & Accessibility
16. File Plan
17. Testing
18. Implementation Order
19. Verification & Acceptance
20. Documentation Updates
21. Risks & Trade-offs
22. Implementation Notes

---

## 1. Decision Log

| Topik                    | Keputusan                                                               |
| ------------------------ | ----------------------------------------------------------------------- |
| Table foundation         | TanStack Table 9.3.1 dipasang Phase 7                                   |
| Form foundation          | React Hook Form 7.93.0 + resolvers 7.0.13 dipasang Phase 7              |
| DataTable mode           | Manual server-side pagination, sorting, filtering                       |
| Table Phase 9            | Faceted filter, column visibility, resizing, reordering, export ditunda |
| Role key                 | Built-in key tetap; custom key otomatis `custom_<slug>`                 |
| Role key mutation        | Key immutable setelah dibuat                                            |
| Super Admin              | Immutable, permission read-only, tidak dapat dihapus                    |
| Built-in role lain       | Dapat edit name, description, permission                                |
| Custom role              | Dapat edit dan delete jika tidak dipakai user                           |
| Auth coherence           | Demo auth tetap memakai fixture 5 akun dan role built-in                |
| Demo users               | `usr_0001` sampai `usr_0005` tidak dapat dihapus                        |
| Profile edit             | Update UserService, role lookup, lalu sync Active AuthSession           |
| Avatar                   | Initials + optional image URL                                           |
| Password/2FA             | Simulasi UI, tidak mengubah credential                                  |
| Active sessions          | Hanya sesi aktif saat ini                                               |
| Connected accounts       | Empty state jujur                                                       |
| Workspace settings       | localStorage `uad-workspace-settings-v1`, tidak mengubah AppConfig      |
| Appearance               | Tetap memakai `AppearanceProvider` dan ThemeCustomizer                  |
| Notification prefs       | Personal, di `/notifications`, membutuhkan `notifications.update`       |
| Workspace notif prefs    | Di `/settings/notifications`, membutuhkan `settings.update`             |
| Notification ownership   | Hanya notifikasi milik user aktif                                       |
| Notification menu        | Current user, unread count, 5 latest, mark all jika permission update   |
| Audit                    | Semua CRUD Users/Roles/Settings menulis audit log                       |
| Notification side effect | Actor menerima receipt notification untuk CRUD Users/Roles              |
| Bulk users               | Bulk status active/inactive/suspended; bukan delete                     |
| CRUD UX                  | Full pages dan route detail                                             |
| Routes roles             | Tambah `/roles/new`                                                     |
| Settings permission      | General/Security/Workspace Notifications write butuh `settings.update`  |
| Profile/Appearance       | Personal, boleh untuk semua authenticated                               |
| Testing                  | Vitest + browser QA; RTL/E2E tetap Phase 11                             |

### 1.1. Catatan Penyimpangan Phase Plan

Phase 9 menjadwalkan pemasangan TanStack Table dan RHF. Phase 7 memasang keduanya lebih awal karena Users dan Roles membutuhkan table serta form reusable.

Aturan:

- Phase 7 membangun fondasi `DataTable` dan `Form` yang stabil.
- Phase 9 hanya memperluas kemampuan, tidak mengganti fondasi.
- DataTable Phase 7 belum mendukung column visibility, resizing, reordering, faceted filter, import, dan export.
- RHF Phase 7 dipakai untuk form CRUD dan settings.
- Dokumentasi Phase 9 harus memperbarui status fondasi ini.

### 1.2. Catatan Auth Terhadap Modul

Mock auth Phase 5 membaca fixture akun demo dan role built-in secara langsung. Phase 7 mengubah users dan roles di MockDatabase.

Keputusan:

- Login demo tetap memakai 5 akun fixture.
- Perubahan nama, email, avatar, role, atau permission user di Core Modules tidak mengubah credential login demo.
- Profile fields tetap disinkronkan ke session aktif agar header langsung berubah.
- Role atau permission yang berubah membutuhkan logout dan login ulang untuk memperbarui session permission.
- Demo account users tidak dapat dihapus.
- Custom role dapat dibuat dan diassign ke user data, tetapi tidak memiliki akun login demo.
- Batasan ini harus terlihat di UI dan dokumentasi.

---

## 2. Scope & Non-Goals

### 2.1. Scope

- Shared `DataTable` berbasis TanStack Table.
- Shared form primitives berbasis React Hook Form dan Zod.
- Users listing, detail, create, edit, status, delete, search, filter, sort, pagination, bulk status.
- Roles listing, detail, create custom role, edit permission, permission matrix, delete custom role.
- User-role assignment.
- Profile personal information, avatar URL, change password simulation, active sessions, connected accounts empty state.
- Settings layout dan lima halaman settings.
- General, Security, dan Workspace Notification settings di localStorage.
- Appearance settings memakai ThemeCustomizer.
- Notification center untuk current user.
- Notification preferences personal.
- Notification dropdown current user.
- Audit log dan actor receipt notification untuk CRUD.
- Permission-aware route dan action.
- Loading, empty, error, no-result, dan success states.
- Unit/integration test dan browser QA.
- Dokumentasi kontrak baru.

### 2.2. Non-Goals

- Real authentication atau backend authorization.
- Password hashing, credential update, atau produksi.
- 2FA nyata.
- OAuth connected accounts.
- Multi-session nyata.
- Avatar file upload dan object storage.
- Workspace branding runtime apply ke AppShell.
- Real email atau push notification.
- Notification preference enforcement terhadap fixture.
- Bulk delete users.
- Column visibility, resizing, reordering, faceted filter, import, dan export.
- Analytics/reports/files/billing/support modules.
- RTL, component test, Playwright, atau E2E baru.
- Multi-tenant.
- i18n runtime penuh.

---

## 3. Baseline Codebase

| Item                 | Kondisi                                             |
| -------------------- | --------------------------------------------------- |
| Shell                | Phase 3, responsive, permission-aware navigation    |
| Data layer           | Phase 4, MockDatabase 50 users, 6 roles, 30/60 logs |
| Auth                 | Phase 5, 5 demo accounts, session 8 jam             |
| Dashboard            | Phase 6, 6 preset, Recharts                         |
| Permission           | 23 permission, 6 built-in roles                     |
| User CRUD service    | List, get, create, update, setStatus, delete        |
| Role CRUD service    | List, get, create, update, delete                   |
| Notification service | List, get, markRead, markAllRead, unread, delete    |
| Audit service        | List dan getById; belum ada create                  |
| Settings             | Appearance localStorage; workspace settings belum   |
| Profile              | Belum ada                                           |
| Notification menu    | Empty state Phase 3                                 |
| Routes core          | Masih placeholder                                   |
| TanStack Table       | Belum terpasang                                     |
| React Hook Form      | Belum terpasang                                     |
| TanStack Query       | Tidak dipakai                                       |
| Test                 | 161 unit/integration, environment node              |

Aturan baseline:

- Phase 4 repository/service pattern dipertahankan.
- UI tidak mengakses MockDatabase langsung.
- CompositionProvider tetap di dashboard layout.
- AuthProvider tetap di root layout.
- ModuleAccessGuard tetap menjaga module-level access.
- Existing data fixtures dan deterministic ID dipertahankan.
- Tidak memakai TanStack Query.
- Tidak menambah library UI baru selain TanStack Table dan RHF.
- Tidak mengubah visual shell di luar halaman core dan NotificationMenu.

---

## 4. Architecture Overview

### 4.1. Runtime Composition

```text
app/(dashboard)/
├── users/
│   ├── page.tsx                 -> UserManagement
│   ├── new/page.tsx             -> UserCreatePage
│   └── [id]/page.tsx            -> UserDetailPage
├── roles/
│   ├── page.tsx                 -> RoleManagement
│   ├── new/page.tsx             -> RoleCreatePage
│   └── [id]/page.tsx            -> RoleDetailPage
├── notifications/page.tsx       -> NotificationCenter
└── settings/
    ├── layout.tsx               -> SettingsLayout + SettingsNav
    ├── page.tsx                 -> redirect /settings/general
    ├── general/page.tsx
    ├── appearance/page.tsx
    ├── security/page.tsx
    ├── notifications/page.tsx
    └── profile/page.tsx
```

### 4.2. Provider Flow

```text
RootLayout
└── ThemeProvider
    └── AuthProvider
        └── DashboardLayout
            └── AuthGuard
                └── ModuleAccessGuard
                    └── CompositionProvider
                        └── AppShell
                            └── Core Module Pages
```

- `CompositionProvider` menyediakan services Phase 7.
- `PermissionRouteGuard` dipakai pada route yang membutuhkan action permission.
- Action permission di halaman read-only memakai `PermissionGate` atau conditional rendering.
- NotificationMenu memakai `useServices()` dan `useAuth()`.

### 4.3. Service Graph

```text
AppContainer
├── users: UserService
├── roles: RoleService
├── notifications: NotificationService
├── notificationPreferences: NotificationPreferenceService
├── auditLogs: AuditLogService
├── profile: ProfileService
└── settings: SettingsService
```

Repository graph:

```text
UserService
├── UserRepository
├── RoleRepository
├── NotificationRepository
└── AuditLogRepository

RoleService
├── RoleRepository
├── UserRepository
├── NotificationRepository
└── AuditLogRepository

ProfileService
├── UserService
└── RoleService

SettingsService
├── SettingsRepository
└── AuditLogService

NotificationPreferenceService
└── NotificationPreferenceStore
```

### 4.4. Data Flow Users

```text
UserManagement
  -> useUsers()
  -> UserService.list()
  -> MockUserRepository
  -> MockDatabase
```

Mutation:

```text
UserForm / action
  -> UserService.create/update/setStatus/delete({ ...input, actorId })
  -> MockDatabase mutation
  -> audit log create
  -> actor notification create
  -> UI refresh + toast
```

### 4.5. Data Flow Roles

```text
RoleManagement
  -> useRoles()
  -> RoleService.listWithCounts()
  -> MockRoleRepository + MockUserRepository
```

Mutation:

```text
RoleForm
  -> RoleService.createCustomRole/update/delete
  -> MockDatabase mutation
  -> audit log
  -> actor notification
```

### 4.6. Data Flow Profile

```text
ProfileForm
  -> ProfileService.updateProfile()
  -> UserService.update()
  -> RoleService.getById()
  -> build AuthUser
  -> AuthProvider.updateSessionUser()
  -> localStorage session + current user state
```

### 4.7. Data Flow Settings

```text
SettingsForm
  -> useWorkspaceSettings()
  -> SettingsService.updateGeneral/updateSecurity/updateWorkspaceNotifications
  -> LocalStorageSettingsRepository
  -> AuditLogService.record()
```

### 4.8. Data Flow Notifications

```text
NotificationCenter / NotificationMenu
  -> NotificationService
  -> MockNotificationRepository
  -> MockDatabase

NotificationPreferenceCard
  -> NotificationPreferenceService
  -> LocalStorageNotificationPreferenceStore
```

---

## 5. Foundation: DataTable & Forms

### 5.1. Dependencies

Install:

```json
{
  "@tanstack/react-table": "9.3.1",
  "react-hook-form": "7.93.0",
  "@hookform/resolvers": "7.0.13"
}
```

Alasan:

- TanStack Table 9 mendukung React 19.
- React Hook Form 7.93 mendukung React 19.
- Resolvers 7.0.13 mendukung Zod 4.
- Semua sudah direncanakan Phase 9; Phase 7 hanya memindahkan fondasi lebih awal.

### 5.2. DataTable API

File: `components/data-table/data-table.tsx`

```ts
interface DataTableProps<TData> {
  columns: ColumnDef<TData>[]
  data: TData[]
  rowCount: number
  pagination: PaginationState
  sorting?: SortingState
  rowSelection?: RowSelectionState
  isLoading?: boolean
  error?: string | null
  toolbar?: React.ReactNode
  bulkActions?: React.ReactNode
  emptyState?: React.ReactNode
  noResultsState?: React.ReactNode
  errorState?: React.ReactNode
  mobileRow?: (row: TData) => React.ReactNode
  getRowId: (row: TData) => string
  onPaginationChange: (state: PaginationState) => void
  onSortingChange?: (state: SortingState) => void
  onRowSelectionChange?: (state: RowSelectionState) => void
  onRetry?: () => void
}
```

Aturan:

- Memakai TanStack Table v9 `features` dan `useTable`.
- Features Phase 7: row pagination, row sorting, row selection.
- `manualPagination: true`, `manualSorting: true`, `manualFiltering: true`.
- `rowCount` berasal dari `PaginatedResult.total`.
- Controlled state untuk pagination, sorting, selection.
- `getRowId` wajib.
- Data sudah dipaginasi server-side.
- Tidak memakai `useReactTable` v8 atau API lama.
- Tidak ada column visibility/resizing/reordering Phase 7.
- Tidak ada TanStack Query.

### 5.3. DataTable UI

Files:

- `components/data-table/data-table.tsx`
- `components/data-table/data-table-pagination.tsx`
- `components/data-table/data-table-column-header.tsx`
- `components/data-table/data-table-bulk-bar.tsx`

Aturan:

- Desktop memakai Table primitive.
- Column header sortable memakai button dan `aria-sort`.
- Checkbox row selection punya accessible name.
- Numeric column rata kanan.
- Long text truncate.
- Action column tidak dominan.
- Pagination menampilkan range, total, previous/next, page size fixed 10 Phase 7.
- Toolbar slot untuk search/filter.
- Bulk bar muncul jika selection > 0.
- Bulk bar menampilkan jumlah selected dan actions.
- Selection reset saat filter, search, sort, page size berubah.
- Empty/no-result berbeda.
- Loading menampilkan skeleton row.
- Error menampilkan retry.
- `mobileRow` opsional; jika ada, desktop table hidden di bawah `md` dan mobile list tampil.
- Mobile list tidak horizontal overflow.
- Row selection checkbox tetap tersedia pada mobile row.
- `aria-label` untuk table.
- Caption sr-only.

### 5.4. Server Table Mapping

```ts
export interface TableQueryState {
  page: number
  pageSize: number
  sort: SortParams[]
}
```

Mapping:

- TanStack `pageIndex` 0-based menjadi `page` 1-based.
- TanStack `SortingState` menjadi `SortParams[]`.
- Search/filter dimiliki parent hook, bukan DataTable.
- Perubahan search/filter/sort mereset `pageIndex` ke 0.
- Fetch berikutnya memakai `PaginationParams`.
- Response `PaginatedResult<T>` menjadi `data` dan `rowCount`.
- `totalPages` dipakai pagination UI.

### 5.5. Form Primitives

File: `components/ui/form.tsx`

Export:

```ts
Form
FormItem
FormLabel
FormControl
FormDescription
FormMessage
FormField
useFormField
```

Aturan:

- Mengikuti API shadcn 4 berbasis React Hook Form.
- `FormField` memakai `Controller`.
- `FormMessage` memakai error message dan `aria-describedby`.
- `FormControl` memakai `Slot`-equivalent Base UI `useRender`/merge props.
- Tidak memakai `asChild` Radix.
- Label visible.
- Root error memakai `setError("root", ...)`.
- Submit button memakai `isSubmitting`.
- Mode `onTouched`.
- `noValidate`.
- Server error tidak menghapus input.
- Toast untuk success, inline message untuk field/root error.

### 5.6. Form Usage Rules

- Semua form CRUD memakai `useForm` + `zodResolver`.
- Search/filter yang bukan form data tidak memakai RHF.
- Form default values typed.
- Create dan edit memiliki schema terpisah.
- `reset` saat edit record berubah.
- `isDirty` dipakai untuk disable submit.
- Field permission tidak diperiksa oleh form; route/action guard menangani.
- Form read-only ditampilkan sebagai detail biasa, bukan input disabled, jika user hanya `read`.

### 5.7. Phase 9 Extension

Phase 9 menambahkan:

- Column visibility, resizing, reordering.
- Faceted filter.
- CSV export.
- Client-side mode.
- Confirmable bulk delete.
- Table state documentation.

Fondasi Phase 7 tidak boleh dibongkar ulang.

---

## 6. Role Key & Auth Coherence

### 6.1. Role Key Types

File: `features/roles/types/role.types.ts`

```ts
export const ROLE_KEYS = [
  "super_admin",
  "admin",
  "manager",
  "staff",
  "viewer",
  "auditor",
] as const

export type BuiltInRoleKey = (typeof ROLE_KEYS)[number]

export type CustomRoleKey = `custom_${string}`

export type RoleKey = BuiltInRoleKey | CustomRoleKey
```

Aturan:

- `ROLE_KEYS` tetap hanya built-in key.
- Custom role memakai prefix `custom_`.
- Key built-in tidak boleh dipakai custom.
- Key immutable setelah role dibuat.
- `Role.key: RoleKey`.
- `AuthUser.roles: RoleKey[]`.

### 6.2. Role Key Schema

File: `features/roles/schemas/role.schema.ts`

```ts
export const customRoleKeySchema = z
  .string()
  .trim()
  .min(8)
  .max(64)
  .regex(/^custom_[a-z0-9]+(?:_[a-z0-9]+)*$/)

export const roleKeySchema = z.union([z.enum(ROLE_KEYS), customRoleKeySchema])
```

Aturan:

- `roleSchema.key` memakai `roleKeySchema`.
- `authUserSchema.roles` memakai `roleKeySchema`.
- Demo accounts tetap built-in.
- Custom role tidak memiliki akun demo login.

### 6.3. Key Generation

File: `features/roles/utils/role-key.ts`

```ts
export function generateCustomRoleKey(name: string): string
export function ensureUniqueRoleKey(
  baseKey: string,
  existingKeys: readonly string[]
): string
```

Aturan:

- Normalisasi lowercase.
- Spasi, dash, underscore, dan karakter non-alfanumerik menjadi satu underscore.
- Buang underscore di awal/akhir.
- Prefix `custom_`.
- Maksimal 64 karakter.
- Jika bentrok, append `_2`, `_3`, dan seterusnya.
- Form menampilkan preview read-only.
- Service tetap memvalidasi unique key.
- Nama role duplicate ditolak sebelum key generation.

Contoh:

```text
Support Agent        -> custom_support_agent
QA & Compliance      -> custom_qa_compliance
Support Agent (2)    -> custom_support_agent_2
```

### 6.4. Create Contract

```ts
export interface CreateCustomRoleInput {
  name: string
  description?: string
  permissions: Permission[]
}

export class RoleService {
  async createCustomRole(input: CreateCustomRoleInput): Promise<Role>
}
```

Aturan:

- Service menghasilkan key unik.
- Key tidak diminta dari user.
- `createRoleSchema` lama boleh dipertahankan untuk internal/test.
- UI create hanya memakai `createCustomRole`.
- Role name dan key unik.

### 6.5. Update Contract

```ts
export interface UpdateRoleInput {
  name?: string
  description?: string
  permissions?: Permission[]
}
```

Aturan:

- `key` tidak boleh diubah.
- `updateRoleSchema` menghapus field key.
- UI menampilkan key read-only.
- Perubahan permission memengaruhi data role, bukan session aktif.

### 6.6. Built-in Rules

- `super_admin` immutable: update dan delete ditolak service.
- Built-in role selain Super Admin dapat edit name, description, permission.
- Built-in role tidak dapat dihapus.
- Custom role dapat delete jika tidak ada user assigned.
- Delete role built-in menghasilkan `CONFLICT`.
- Delete custom role yang masih dipakai menghasilkan `CONFLICT`.
- Role assignment dilakukan via user form.

### 6.7. Auth Coherence

- AuthService tetap membaca demo accounts dan fixtures Phase 5.
- Login demo tidak berubah setelah Users/Roles CRUD.
- Profile update menyinkronkan nama, email, dan avatar ke session aktif.
- Role/permission update membutuhkan re-login untuk session permission baru.
- Custom role tidak bisa login lewat demo account.
- Demo users `usr_0001` sampai `usr_0005` dilindungi dari delete.
- UserService delete demo user menghasilkan `CONFLICT` dengan pesan yang jelas.
- UserService delete self (`actorId === target id`) menghasilkan `CONFLICT`.
- UI menampilkan catatan `Demo sign-in uses fixed credentials` pada user demo dan profile email edit.

---

## 7. Users Module

### 7.1. Routes

| Route         | Isi                  | Permission                        |
| ------------- | -------------------- | --------------------------------- |
| `/users`      | User listing         | `users.read`                      |
| `/users/new`  | Create user          | `users.create`                    |
| `/users/[id]` | Detail dan edit user | `users.read`; edit `users.update` |

### 7.2. Data Contract

Existing contract dipertahankan:

```ts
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
```

Tambahan:

- `avatar` memakai URL valid.
- `CreateUserInput` tetap tanpa password.
- `UpdateUserInput` dapat menerima avatar hanya dari ProfileService.
- Admin user form tidak menampilkan avatar upload.

User query:

```ts
interface UserListQuery {
  search: string
  status?: UserStatus
  roleId?: string
  page: number
  pageSize: number
  sort: SortParams[]
}
```

### 7.3. User Service Mutation Context

```ts
export interface MutationContext {
  actorId?: string
}
```

Methods:

```ts
create(input: CreateUserInput, context?: MutationContext): Promise<User>
update(id: string, input: UpdateUserInput, context?: MutationContext): Promise<User>
setStatus(id: string, status: UserStatus, context?: MutationContext): Promise<User>
delete(id: string, context?: MutationContext): Promise<void>
```

Aturan:

- Context optional agar test Phase 4 lama tetap deterministik.
- Jika actorId diberikan, audit dan notification side effect berjalan.
- Jika actorId tidak diberikan, tidak ada side effect.
- `delete` menolak demo users dan self delete.

### 7.4. User Listing

Komponen:

- `UserManagement`
- `UserTable`
- `UserToolbar`
- `UserBulkActions`
- `UserStatusBadge`
- `UserRowActions`

Fitur:

- Search nama/email.
- Filter status.
- Filter role.
- Sort name, email, status, createdAt, updatedAt.
- Pagination 10.
- Row selection.
- Bulk status.
- Row actions view/edit/status/delete.
- Role label dari roles.
- Avatar initial atau image URL.
- Mobile card list.
- Empty: belum ada user.
- No results: filter/search tidak cocok.
- Error: retry.

Search:

- Input controlled.
- `useDeferredValue` untuk query agar input tetap responsif.
- Reset page 0 saat search berubah.
- Filter role/status via Select.
- Clear all filters.

Sorting:

- Nama, email, status, created, updated.
- Role dan action tidak sortable.

Pagination:

- Default 10.
- Total dari response.
- Page size fixed Phase 7.

### 7.5. User Create

File/page:

- `UserCreatePage`
- `UserForm variant="create"`

Fields:

- Name.
- Email.
- Role.
- Status.
- Default status `active`.

Behavior:

- Permission `users.create`.
- Role options dari RoleService list.
- Submit:
  - UserService create dengan actorId current user.
  - Success toast.
  - Navigate `/users/{id}`.
- Error:
  - Duplicate email: inline email error.
  - Invalid role: root error.
  - Other: root error.
- Cancel kembali ke `/users`.

### 7.6. User Detail & Edit

File/page:

- `UserDetailPage`
- `UserDetail`
- `UserForm variant="edit"`
- `UserStatusActions`
- `UserDeleteDialog`

Fitur:

- Identity card: avatar, name, email, status, role.
- Metadata: created, updated.
- Role assignment via form.
- Edit name, email, role, status.
- Read-only jika tidak punya `users.update`.
- Status actions:
  - Active.
  - Inactive.
  - Suspended.
  - Invited.
- Status action memerlukan `users.update`.
- Delete memerlukan `users.delete`.
- Delete confirmation AlertDialog.
- Delete conflict menampilkan alasan:
  - Notifications attached.
  - Audit logs attached.
  - Demo account protected.
  - Self delete.
- Demo user notice.
- Role change tidak mengubah demo login role; note.

### 7.7. User Delete

Aturan:

- Single delete only.
- Konfirmasi nama/email.
- UserService constraints.
- Demo users protected.
- Self delete protected.
- Tidak ada bulk delete.
- Toast success.
- Kembali ke `/users` setelah sukses.
- Error tetap di halaman.

### 7.8. User Bulk Status

Fitur:

- Pilih row lintas current page.
- Bulk bar muncul.
- Actions:
  - Activate.
  - Inactive.
  - Suspend.
- Permission `users.update`.
- Confirmation untuk suspend.
- Service dipanggil per selected ID.
- Partial failure ditampilkan:
  - Berhasil N.
  - Gagal M dengan alasan ringkas.
- Selection reset setelah selesai.
- Refresh list.
- Tidak ada bulk delete.

### 7.9. User Hooks

File: `features/users/hooks/use-users.ts`

State:

```ts
{
  data: User[]
  total: number
  isLoading: boolean
  error: AppError | null
  query: UserListQuery
  setSearch
  setStatus
  setRole
  setPage
  setSort
  refresh
}
```

Aturan:

- Service dari `useServices()`.
- Fetch effect dengan cancellation.
- Search memakai deferred value.
- Error generic di UI.
- Refresh setelah mutation.
- Role labels dimuat dari `useRoles` atau service role list.
- Tidak ada polling.

### 7.10. User Validation

File: `features/users/schemas/user.schema.ts`

- Name trim, 2-80.
- Email trim lower, valid.
- Role ID exists di service.
- Status enum.
- Avatar URL optional untuk profile.
- Create status default active.
- Update minimal satu field.
- Email unique di service.
- Form schema tidak memakai `any`.

---

## 8. Roles & Permissions Module

### 8.1. Routes

| Route         | Isi                          | Permission                         |
| ------------- | ---------------------------- | ---------------------------------- |
| `/roles`      | Role listing                 | `roles.read`                       |
| `/roles/new`  | Create custom role           | `roles.create`                     |
| `/roles/[id]` | Detail, matrix, edit, delete | `roles.read`; write `roles.update` |

Route `/roles/new` ditambahkan ke route map.

### 8.2. Role List

Komponen:

- `RoleManagement`
- `RoleTable`
- `RoleToolbar`
- `RoleRowActions`
- `RolePermissionBadge`

Columns:

- Name.
- Key.
- Users count.
- Permission count.
- Updated.
- Actions.

Fitur:

- Search name/key/description.
- Filter by permission.
- Sort name, createdAt, updatedAt.
- Pagination 10.
- Row actions view/edit/delete.
- User count dari service.
- Custom key badge.
- Built-in key badge.
- Super Admin immutable badge.

Role search:

- Repository search also matches `role.key`.
- `RoleFilters` tetap mendukung permission.

Role list row:

```ts
export interface RoleListRow {
  role: Role
  userCount: number
}
```

`RoleService.listWithCounts` menghasilkan row ini dengan user repository count.

### 8.3. Create Role

Page:

- `RoleCreatePage`.
- `RoleForm variant="create"`.
- Permission `roles.create`.

Fields:

- Name.
- Description.
- Permissions.
- Key preview read-only.

Behavior:

- Key generated dari name.
- Key preview live.
- Permissions minimal 1.
- Submit `createCustomRole` dengan actorId.
- Success toast.
- Navigate `/roles/{id}`.
- Duplicate name/key root error.
- Cancel ke `/roles`.
- Tidak bisa membuat built-in key.

### 8.4. Role Detail & Edit

Page:

- `RoleDetailPage`.
- `RoleDetail`.
- `RoleForm variant="edit"`.
- `PermissionMatrix`.
- `RoleDeleteDialog`.

Fields:

- Name.
- Description.
- Key read-only.
- Permissions.

Rules:

- Super Admin: semua field read-only, no save, no delete.
- Built-in lain: name/description/permissions editable, key read-only, no delete.
- Custom: editable, key read-only, delete allowed jika user count 0.
- Read-only jika tidak punya `roles.update`.
- Delete permission `roles.delete`.
- Admin role tidak punya `roles.delete`.
- Super Admin role key immutable.

### 8.5. Permission Matrix

File: `features/roles/config/permission-groups.ts`

```ts
export interface PermissionGroup {
  id: string
  label: string
  permissions: Permission[]
}
```

Groups:

| Group         | Permission                                                     |
| ------------- | -------------------------------------------------------------- |
| Dashboard     | dashboard.read                                                 |
| Users         | users.read, users.create, users.update, users.delete           |
| Roles         | roles.read, roles.create, roles.update, roles.delete           |
| Analytics     | analytics.read                                                 |
| Reports       | reports.read, reports.export                                   |
| Files         | files.read, files.upload, files.delete                         |
| Billing       | billing.read                                                   |
| Audit logs    | audit_logs.read                                                |
| Support       | support.read                                                   |
| Notifications | notifications.read, notifications.update, notifications.delete |
| Settings      | settings.read, settings.update                                 |

UI:

- Grid group cards atau sections.
- Checkbox per permission.
- Select all per group.
- Selected count summary.
- Permission label human-readable.
- Disabled untuk Super Admin dan read-only role.
- Mobile stack.
- Checkbox accessible.
- Perubahan permission hanya pada draft sampai submit.

Permission labels:

- Registry `PERMISSION_LABELS` typed.
- Jangan derive label dari string permission mentah di UI.
- `settings.read` = View settings.
- `settings.update` = Change workspace settings.

### 8.6. Role Delete

Aturan:

- Hanya custom role.
- Hanya jika `roles.delete`.
- Hanya jika user count 0.
- Confirmation dialog.
- Service conflict ditampilkan.
- Super Admin tidak dapat dihapus.
- Built-in role tidak dapat dihapus.
- Setelah delete kembali ke `/roles`.

### 8.7. User-Role Assignment

- Assignment utama melalui UserForm role select.
- Role detail menampilkan assigned users preview atau count.
- Link ke `/users?roleId={id}` dapat dipakai jika Users page mendukung read query param.
- Role options berasal dari RoleService.
- Custom role dapat dipilih user.
- Role key built-in/custom ditampilkan.
- Perubahan role data tidak mengubah demo login role.

### 8.8. Role Service Extension

```ts
class RoleService {
  listWithCounts(
    filters: RoleFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<RoleListRow>>

  createCustomRole(
    input: CreateCustomRoleInput,
    context?: MutationContext
  ): Promise<Role>

  update(
    id: string,
    input: UpdateRoleInput,
    context?: MutationContext
  ): Promise<Role>

  delete(id: string, context?: MutationContext): Promise<void>
}
```

Rules:

- Super Admin update/delete throws `CONFLICT`.
- Built-in delete throws `CONFLICT`.
- Custom delete user check existing.
- Role name/key unique.
- Permission array unique and valid.

---

## 9. Profile & Session Sync

### 9.1. Route

`/settings/profile`.

Permission:

- Authenticated.
- `settings.read` untuk settings layout.
- Personal edit tidak membutuhkan `settings.update`.

### 9.2. Profile Data

```ts
export interface ProfileData {
  user: User
  role: Role
}

export interface UpdateProfileInput {
  name: string
  email: string
  avatar?: string | null
}

export interface ProfileUpdateResult {
  user: User
  authUser: AuthUser
}
```

### 9.3. Profile Service

File: `features/profile/services/profile.service.ts`

```ts
export class ProfileService {
  constructor(
    private readonly users: UserService,
    private readonly roles: RoleService
  ) {}

  async getProfile(userId: string): Promise<ProfileData>
  async updateProfile(
    userId: string,
    input: UpdateProfileInput
  ): Promise<ProfileUpdateResult>
}
```

Behavior:

1. Ambil user.
2. Ambil role dari `user.roleId`.
3. Update user via UserService.
4. Map role ke `AuthUser`.
5. Return profile result.

`toAuthUser`:

- id, name, email, avatar dari user.
- roles `[role.key]`.
- roleLabel `role.name`.
- permissions `role.permissions`.

### 9.4. Session Sync

Auth contract baru:

```ts
class AuthService {
  updateSessionUser(user: AuthUser): AuthSession
}

interface AuthContextValue {
  updateUser: (user: AuthUser) => void
}
```

Behavior:

- AuthService load current session.
- Jika tidak ada atau invalid, throw `UNAUTHORIZED`.
- Session baru mempertahankan issuedAt/expiresAt.
- User diganti.
- Session disimpan.
- AuthProvider state diperbarui.
- UserMenu dan profile header langsung berubah.
- Session expiry tetap sama.

Aturan:

- Hanya name, email, avatar, roleLabel, permissions yang diperbarui.
- Demo login credential tidak berubah.
- Email baru tidak mengubah credential login demo.

### 9.5. Profile UI

Components:

- `ProfileForm`.
- `ProfileAvatar`.
- `ChangePasswordForm`.
- `ActiveSessions`.
- `ConnectedAccounts`.
- `AccountInformation`.

ProfileForm fields:

- Name.
- Email.
- Avatar URL optional.
- Read-only role.
- Status.
- Account created/updated.

Avatar:

- `AvatarImage` jika URL valid.
- Fallback initials.
- URL divalidasi `z.url()`.
- Empty string menghapus avatar.
- Tidak ada file upload.

ChangePasswordForm:

- Current password.
- New password.
- Confirm password.
- Zod validation.
- Submit simulasi.
- Success: `Demo password unchanged. Sign-in still uses demo1234.`
- Tidak memanggil service.
- Tidak menyimpan password.

Two-factor:

- Status card read-only.
- `2FA is not enforced in this demo.`
- Tidak ada fake QR atau secret.

ActiveSessions:

- Sesi aktif saat ini.
- Device label `This browser`.
- Issued at.
- Expires at.
- Current badge.
- Login history hanya sesi ini.
- Tidak ada fake IP.

ConnectedAccounts:

- Empty state.
- `Connected accounts arrive with a real backend.`
- Tidak ada tombol OAuth palsu.

### 9.6. Demo Account Note

Jika user id `usr_0001` sampai `usr_0005`:

- Tampilkan note `Demo sign-in uses fixed credentials. Profile edits do not change the demo login email.`
- Email edit tetap disimpan di MockDatabase dan session.
- Login demo tetap memakai fixture lama.

---

## 10. Settings

### 10.1. Routes & Layout

| Route                     | Isi                             | Write permission  |
| ------------------------- | ------------------------------- | ----------------- |
| `/settings`               | Redirect `/settings/general`    | -                 |
| `/settings/general`       | Workspace general               | `settings.update` |
| `/settings/appearance`    | Personal theme                  | authenticated     |
| `/settings/security`      | Workspace security policy       | `settings.update` |
| `/settings/notifications` | Workspace notification defaults | `settings.update` |
| `/settings/profile`       | Personal profile                | authenticated     |

SettingsLayout:

- H1 `Settings`.
- Subnav: General, Appearance, Security, Notifications, Profile.
- Desktop: left subnav sticky.
- Mobile: horizontal scroll tabs.
- Page content h2.
- Satu h1 di layout.
- Subnav active from pathname.
- Permission-aware nav: Settings hidden without settings.read by module guard.
- Profile/Appearance visible to all settings.read.

### 10.2. Workspace Settings Contract

File: `features/settings/types/settings.types.ts`

```ts
export interface WorkspaceGeneralSettings {
  appName: string
  appDescription: string
  logoUrl?: string
  locale: "en-US" | "id-ID"
  timezone: "UTC" | "Asia/Jakarta"
  dateFormat: "MMM d, yyyy" | "dd MMM yyyy" | "yyyy-MM-dd"
}

export interface WorkspaceSecuritySettings {
  passwordMinLength: number
  requireTwoFactor: boolean
}

export interface WorkspaceNotificationSettings {
  emailEnabled: boolean
  inAppEnabled: boolean
  categories: Record<NotificationCategory, boolean>
}

export interface WorkspaceSettings {
  general: WorkspaceGeneralSettings
  security: WorkspaceSecuritySettings
  notifications: WorkspaceNotificationSettings
}
```

Defaults:

- `appName`: `APP_CONFIG.name`.
- `appDescription`: `APP_CONFIG.description`.
- `logoUrl`: undefined.
- `locale`: `en-US`.
- `timezone`: `UTC`.
- `dateFormat`: `MMM d, yyyy`.
- `passwordMinLength`: 8.
- `requireTwoFactor`: false.
- Semua notification category true.
- `emailEnabled`: true.
- `inAppEnabled`: true.

### 10.3. Storage

Key: `uad-workspace-settings-v1`

Payload:

```ts
{
  version: 1,
  data: WorkspaceSettings
}
```

Aturan:

- Zod strict.
- Invalid payload dihapus, fallback defaults.
- Save failure `STORAGE_ERROR`.
- Storage unavailable fallback defaults.
- Tidak masuk MockDatabase.
- Tidak mengubah `APP_CONFIG`.
- Tidak mengubah AppShell branding.
- General settings bersifat preview.

### 10.4. Settings Repository & Service

Files:

- `features/settings/repositories/settings.repository.ts`
- `infrastructure/settings/local-storage-settings.repository.ts`
- `features/settings/services/settings.service.ts`
- `composition/settings.ts`

```ts
export interface SettingsRepository {
  load(): WorkspaceSettings
  save(settings: WorkspaceSettings): void
  clear(): void
}

export class SettingsService {
  get(): WorkspaceSettings
  updateGeneral(
    input: WorkspaceGeneralSettings,
    actorId?: string
  ): WorkspaceSettings
  updateSecurity(
    input: WorkspaceSecuritySettings,
    actorId?: string
  ): WorkspaceSettings
  updateWorkspaceNotifications(
    input: WorkspaceNotificationSettings,
    actorId?: string
  ): WorkspaceSettings
}
```

Behavior:

- Update meload current settings, merge section, save.
- Audit log `settings.updated` jika actorId.
- Audit metadata `{ section }`.
- Tidak membuat notification.
- Audit failure non-blocking.
- Settings service masuk AppContainer.

### 10.5. General Settings Page

Fields:

- Application name.
- Application description.
- Logo URL optional.
- Locale.
- Timezone.
- Date format.

Behavior:

- `settings.update` untuk save.
- Role tanpa permission: read-only fields atau detail, save disabled/hidden.
- Preview card menampilkan app name, description, logo/initial.
- Notice: `Preview only. AppConfig remains the deployment source.`
- Save toast.
- Audit side effect.
- No shell apply.

### 10.6. Appearance Settings Page

- Reuse `ThemeCustomizer`.
- Personal untuk semua authenticated.
- Tidak membutuhkan settings.update.
- Existing AppearanceProvider/localStorage.
- Tidak mengubah kontrak chart palette.

### 10.7. Security Settings Page

Fields:

- Minimum password length 8-72.
- Require 2FA toggle.
- Current session summary.
- Login history current session.
- Note policy is demo and not enforced by AuthService.
- Write settings.update.
- Read-only for others.
- Personal change password link to Profile.
- No real 2FA setup.

### 10.8. Workspace Notifications Settings Page

Fields:

- Email notifications default.
- In-app notifications default.
- Category toggles.
- Write settings.update.
- Read-only for others.
- Note defaults are demo and do not filter fixtures.
- Link to `/notifications` personal preferences if user has notifications.update.

### 10.9. Personal Notification Preferences

Personal notification preferences berada di `/notifications`, bukan `/settings/notifications`.

- Requires `notifications.update`.
- Stored per user.
- Detail di section 11.

---

## 11. Notifications

### 11.1. Notification Center Route

`/notifications`.

- Permission `notifications.read`.
- Hanya notification user aktif.
- Admin/Manager/Staff/Viewer melihat inbox masing-masing.
- Tidak ada workspace-wide inbox.

### 11.2. Notification Query

```ts
interface NotificationCenterQuery {
  search: string
  category?: NotificationCategory
  read?: boolean
  page: number
  pageSize: number
  sort: SortParams[]
}
```

Service call:

```ts
notifications.list(
  { userId: user.id, search, category, read },
  { page, pageSize },
  sort
)
```

- Default sort createdAt desc.
- Filter read/unread.
- Search title/message.
- Pagination 10.
- DataTable.
- Mobile cards.

### 11.3. Notification Center Actions

| Action        | Permission             |
| ------------- | ---------------------- |
| View          | `notifications.read`   |
| Mark read     | `notifications.update` |
| Mark all read | `notifications.update` |
| Open href     | `notifications.read`   |
| Delete        | `notifications.delete` |
| Preferences   | `notifications.update` |

Behavior:

- Mark read updates DB.
- Mark all read `userId` current.
- Delete notification milik user aktif.
- Delete notifikasi user lain ditolak UI/service.
- Viewer read-only.
- Delete confirmation.
- Success toast.
- Refresh list/unread.
- Emit `uad:notifications-changed`.
- Filter no results vs empty.

Service addition:

- `NotificationService.getForUser(id,userId)`.
- `markReadForUser(id,userId)`.
- `deleteForUser(id,userId)`.
- Menolak notifikasi milik user lain dengan `NOT_FOUND` atau `FORBIDDEN`.
- Existing methods tetap.

### 11.4. Notification Preferences

File:

- `features/notifications/types/notification-preferences.types.ts`
- `features/notifications/schemas/notification-preferences.schema.ts`
- `features/notifications/repositories/notification-preference.store.ts`
- `infrastructure/notifications/local-storage-notification-preferences.ts`
- `features/notifications/services/notification-preference.service.ts`

Contract:

```ts
export interface NotificationPreferences {
  emailEnabled: boolean
  inAppEnabled: boolean
  categories: Record<NotificationCategory, boolean>
}
```

Storage key: `uad-notification-preferences-v1`

Payload:

```ts
{
  version: 1,
  users: Record<string, NotificationPreferences>
}
```

Defaults:

- Email true.
- In-app true.
- Semua kategori true.

Aturan:

- Per user ID.
- Invalid user entry dihapus/fallback.
- Save failure `STORAGE_ERROR`.
- Preferences tidak memfilter fixture.
- UI note: `Preferences are saved for this demo. A real backend would apply them.`
- Requires `notifications.update`.
- Viewer read-only.

### 11.5. Notification Menu

File: `components/navigation/notification-menu.tsx`

Behavior:

- Current user only.
- Unread count.
- 5 notification terbaru.
- Category label.
- Relative or formatted time.
- Click item:
  - Mark read jika permission update.
  - Navigate href jika ada.
- Mark all read jika permission update.
- Link to `/notifications`.
- Empty state current user.
- View-only untuk tanpa update.
- Refresh on `uad:notifications-changed`.
- Refresh on open.
- Max width 80/320.
- No polling.
- No fake notifications.

Event:

- `uad:notifications-changed` custom event.
- Emitter helper di `features/notifications/utils/notification-events.ts`.
- Page/list/preferences mutations emit.
- Menu listens.

### 11.6. Notification Labels

- Category labels map typed.
- Category icons relevant:
  - system: Settings.
  - account: User.
  - billing: CreditCard.
  - security: Shield.
  - support: LifeBuoy.
- Icons decorative.
- Read/unread not color-only; text or badge.
- Unread count accessible.

---

## 12. Audit & Notification Side Effects

### 12.1. Audit Repository Create

Extend:

```ts
export interface CreateAuditLogInput {
  actorId: string
  action: string
  entityType: string
  entityId: string
  summary: string
  metadata?: Record<string, unknown>
}

export interface AuditLogRepository {
  // existing
  create(input: CreateAuditLogInput): Promise<AuditLog>
}
```

Mock:

- `nextId(draft, "auditLogs")`.
- createdAt dari database clock.
- Push to `draft.auditLogs`.
- Return created.

AuditLogService:

```ts
record(input: CreateAuditLogInput): Promise<AuditLog>
```

### 12.2. Notification Repository Create

Extend:

```ts
export interface CreateNotificationInput {
  userId: string
  category: NotificationCategory
  title: string
  message: string
  href?: string
}

export interface NotificationRepository {
  // existing
  create(input: CreateNotificationInput): Promise<Notification>
}
```

Mock:

- `nextId(draft, "notifications")`.
- createdAt clock.
- read false.
- Push.
- Return.

NotificationService:

```ts
create(input: CreateNotificationInput): Promise<Notification>
```

### 12.3. User Side Effects

`UserService` behavior jika actorId ada:

| Action        | Audit action          | Notification                        |
| ------------- | --------------------- | ----------------------------------- |
| Create        | `user.created`        | Actor receipt `User created`        |
| Update        | `user.updated`        | Actor receipt `User updated`        |
| Status change | `user.status_changed` | Actor receipt `User status changed` |
| Delete        | `user.deleted`        | Actor receipt `User deleted`        |

- Notification userId = actorId.
- Category account.
- Href `/users/{id}` atau `/users`.
- Audit entityType `user`.
- Audit metadata minimal.
- Notification actor receipt, bukan target user.
- Side effect best-effort setelah mutation.
- Side effect failure tidak rollback mutation.
- Tanpa actorId, tidak ada side effect.

### 12.4. Role Side Effects

| Action | Audit action   | Notification                 |
| ------ | -------------- | ---------------------------- |
| Create | `role.created` | Actor receipt `Role created` |
| Update | `role.updated` | Actor receipt `Role updated` |
| Delete | `role.deleted` | Actor receipt `Role deleted` |

- Category system.
- Href `/roles/{id}` atau `/roles`.
- Audit entityType `role`.
- Key/permission changes tidak mengubah session aktif.

### 12.5. Settings Side Effects

- `settings.updated`.
- entityType `settings`.
- entityId section name.
- Audit only.
- No notification.

### 12.6. Side Effect Rules

- Side effects dijalankan setelah primary mutation sukses.
- Mutation rollback tidak dilakukan jika audit/notification gagal.
- Failure tidak menggagalkan user action.
- Tests memastikan actorId menghasilkan log/notification.
- Tests memastikan tanpa actorId tidak mengubah collection.
- Actor receipt tidak boleh membuat target user tidak bisa dihapus.
- Notification create tidak menargetkan user yang akan dihapus.

---

## 13. Routes, Navigation & Permissions

### 13.1. Route Map

| Route                     | Module        | Read permission      |
| ------------------------- | ------------- | -------------------- |
| `/users`                  | users         | `users.read`         |
| `/users/new`              | users         | `users.create`       |
| `/users/[id]`             | users         | `users.read`         |
| `/roles`                  | roles         | `roles.read`         |
| `/roles/new`              | roles         | `roles.create`       |
| `/roles/[id]`             | roles         | `roles.read`         |
| `/notifications`          | notifications | `notifications.read` |
| `/settings`               | settings      | `settings.read`      |
| `/settings/general`       | settings      | `settings.read`      |
| `/settings/appearance`    | settings      | `settings.read`      |
| `/settings/security`      | settings      | `settings.read`      |
| `/settings/notifications` | settings      | `settings.read`      |
| `/settings/profile`       | settings      | `settings.read`      |

### 13.2. Action Permission Matrix

| Action                           | Permission             |
| -------------------------------- | ---------------------- |
| Create user                      | `users.create`         |
| Edit user / status / bulk status | `users.update`         |
| Delete user                      | `users.delete`         |
| Create role                      | `roles.create`         |
| Edit role / permission matrix    | `roles.update`         |
| Delete custom role               | `roles.delete`         |
| Mark notification read/all       | `notifications.update` |
| Delete notification              | `notifications.delete` |
| Personal notification prefs      | `notifications.update` |
| Save General settings            | `settings.update`      |
| Save Security settings           | `settings.update`      |
| Save Workspace Notifications     | `settings.update`      |
| Edit profile                     | authenticated          |
| Edit appearance                  | authenticated          |

### 13.3. PermissionRouteGuard

File: `features/auth/components/permission-route-guard.tsx`

```tsx
<PermissionRouteGuard permissions={["users.create"]}>
  {children}
</PermissionRouteGuard>
```

Behavior:

- Client component.
- Uses `hasAllPermissions`.
- If allowed render children.
- If denied redirect `/access-denied?from=...`.
- Loading/deterministic before redirect.
- Tidak menggantikan ModuleAccessGuard.
- Dipakai di `/users/new` dan `/roles/new`.
- Detail page tetap memakai read permission.

### 13.4. Navigation

- Existing module navigation covers core routes.
- Settings route remains one top-level item.
- `/settings` redirect.
- Role/user detail tidak muncul di sidebar.
- Active navigation tetap `/users`, `/roles`, `/notifications`, `/settings`.
- Breadcrumb:
  - Users > Create user / User name.
  - Roles > Create role / Role name.
  - Settings > General.
- Notification menu current user.
- No dead links.

### 13.5. Module Guards

- ModuleAccessGuard ensures module permission.
- PermissionRouteGuard ensures action route.
- In-page buttons/actions use PermissionGate.
- Server data layer still would enforce in production; mock UI is not security boundary.
- Viewer sees read-only pages.
- Staff sees users read only.
- Manager can edit users, read roles.
- Admin can create/update/delete users, create/update roles, no role delete.
- Super Admin all, except Super Admin role immutable.

---

## 14. State & Feedback

### 14.1. Loading

- Page skeleton for initial data.
- DataTable skeleton rows.
- Form submit loading.
- Notification menu loading small skeleton.
- No artificial delay.
- `aria-busy`.
- No full-page spinner on mutation.

### 14.2. Empty

- Users empty workspace.
- No search results separate.
- Roles empty (unlikely).
- Notifications empty.
- Connected accounts empty state.
- Active sessions only current.
- No fake data.
- Action next step where possible.

### 14.3. Error

- Data fetch error with retry.
- Mutation error inline/toast.
- Delete conflict explains reason.
- `role="alert"`.
- No stack traces.

### 14.4. Success

- Toast after mutation.
- Inline success for simulated password/2FA.
- Form reset/navigate.
- Table refresh.
- Notification menu event.

### 14.5. Confirmation

- Delete user.
- Delete role.
- Suspend user.
- Bulk suspend.
- Mark all read? No confirmation needed.
- AlertDialog accessible.
- Describes consequence.

### 14.6. Query Param

- Users page optional `?roleId=` filter support.
- Role detail link can filter users by role.
- Other filters remain client state.
- No URL persistence required for search/status/sort/page Phase 7.
- Direct route action guards.

---

## 15. Visual, Responsive & Accessibility

### 15.1. Visual Direction

- Reuse Phase 2/3 visual language.
- Data-dense but calm.
- PageHeader h1 and actions.
- DataTable surface border, no heavy shadow.
- Status badges semantic.
- Settings layout split nav.
- Profile cards compact.
- Notification menu same shell style.
- No new decorative gradients, blobs, or glass.
- No uniform card grid for lists.
- User role and status are text + badge, not color only.
- Destructive actions destructive style.

### 15.2. Responsive

- 320, 390, 768, 1024, 1440.
- DataTable mobile card list for users/roles/notifications.
- No horizontal page overflow.
- Table internal scroll avoided if mobile cards used.
- Settings subnav horizontal scroll.
- Forms one column mobile, two desktop.
- Profile sections stack.
- Notification menu max width.
- Touch target 44px.
- Bulk bar wraps.
- Confirmation dialogs fit 320.

### 15.3. Accessibility

- One h1 per page, except Settings layout h1 + page h2.
- Form labels visible.
- Errors `aria-describedby`, root alert.
- Table sort `aria-sort`, headers.
- Checkbox accessible names.
- Selection state announced.
- Pagination labels.
- Dialog focus trap and Escape.
- Dropdown keyboard.
- Avatar image alt/fallback.
- Icons decorative.
- Status not color-only.
- Focus visible.
- Reduced motion.
- Notification unread announced.
- Settings nav current `aria-current`.
- No dead controls.
- RHF invalid fields.
- Announce toast.

---

## 16. File Plan

### 16.1. Create: Shared Foundation

```text
components/data-table/data-table.tsx
components/data-table/data-table-pagination.tsx
components/data-table/data-table-column-header.tsx
components/data-table/data-table-bulk-bar.tsx
components/ui/form.tsx

features/auth/components/permission-route-guard.tsx
```

### 16.2. Create: Users

```text
features/users/components/user-management.tsx
features/users/components/user-table.tsx
features/users/components/user-toolbar.tsx
features/users/components/user-bulk-actions.tsx
features/users/components/user-form.tsx
features/users/components/user-detail.tsx
features/users/components/user-status-badge.tsx
features/users/components/user-status-actions.tsx
features/users/components/user-delete-dialog.tsx
features/users/hooks/use-users.ts
features/users/hooks/use-user.ts
features/users/utils/user-table.ts
features/users/index.ts (update exports)

app/(dashboard)/users/page.tsx (replace placeholder)
app/(dashboard)/users/new/page.tsx
app/(dashboard)/users/[id]/page.tsx
```

### 16.3. Create: Roles

```text
features/roles/components/role-management.tsx
features/roles/components/role-table.tsx
features/roles/components/role-toolbar.tsx
features/roles/components/role-form.tsx
features/roles/components/role-detail.tsx
features/roles/components/permission-matrix.tsx
features/roles/components/role-permission-badge.tsx
features/roles/components/role-delete-dialog.tsx
features/roles/config/permission-groups.ts
features/roles/hooks/use-roles.ts
features/roles/hooks/use-role.ts
features/roles/utils/role-key.ts
features/roles/utils/role-table.ts

app/(dashboard)/roles/page.tsx (replace placeholder)
app/(dashboard)/roles/new/page.tsx
app/(dashboard)/roles/[id]/page.tsx
```

### 16.4. Create: Profile

```text
features/profile/components/profile-form.tsx
features/profile/components/profile-avatar.tsx
features/profile/components/change-password-form.tsx
features/profile/components/active-sessions.tsx
features/profile/components/connected-accounts.tsx
features/profile/components/account-information.tsx
features/profile/hooks/use-profile.ts
features/profile/schemas/profile.schema.ts
features/profile/services/profile.service.ts
features/profile/types/profile.types.ts
features/profile/index.ts
```

### 16.5. Create: Settings

```text
features/settings/components/settings-layout.tsx
features/settings/components/settings-nav.tsx
features/settings/components/general-settings-form.tsx
features/settings/components/appearance-settings.tsx
features/settings/components/security-settings-form.tsx
features/settings/components/workspace-notification-settings-form.tsx
features/settings/hooks/use-workspace-settings.ts
features/settings/repositories/settings.repository.ts
features/settings/schemas/settings.schema.ts
features/settings/services/settings.service.ts
features/settings/types/settings.types.ts
features/settings/index.ts

infrastructure/settings/local-storage-settings.repository.ts
composition/settings.ts

app/(dashboard)/settings/layout.tsx
app/(dashboard)/settings/page.tsx (redirect)
app/(dashboard)/settings/general/page.tsx
app/(dashboard)/settings/appearance/page.tsx
app/(dashboard)/settings/security/page.tsx
app/(dashboard)/settings/notifications/page.tsx
app/(dashboard)/settings/profile/page.tsx
```

### 16.6. Create: Notifications

```text
features/notifications/components/notification-center.tsx
features/notifications/components/notification-toolbar.tsx
features/notifications/components/notification-preferences.tsx
features/notifications/hooks/use-notifications.ts
features/notifications/hooks/use-notification-preferences.ts
features/notifications/repositories/notification-preference.store.ts
features/notifications/schemas/notification-preferences.schema.ts
features/notifications/services/notification-preference.service.ts
features/notifications/types/notification-preferences.types.ts
features/notifications/utils/notification-events.ts

infrastructure/notifications/local-storage-notification-preferences.ts
composition/notification-preferences.ts (optional, dapat masuk container)

app/(dashboard)/notifications/page.tsx (replace placeholder)
```

### 16.7. Modify

```text
package.json
bun.lock
composition/container.ts
features/roles/types/role.types.ts
features/roles/schemas/role.schema.ts
features/roles/services/role.service.ts
features/roles/repositories/role.repository.ts
features/roles/index.ts
features/users/services/user.service.ts
features/users/types/user.types.ts
features/users/schemas/user.schema.ts
features/users/index.ts
features/notifications/services/notification.service.ts
features/notifications/repositories/notification.repository.ts
features/notifications/index.ts
features/audit-logs/services/audit-log.service.ts
features/audit-logs/repositories/audit-log.repository.ts
features/audit-logs/index.ts
features/auth/services/auth.service.ts
features/auth/providers/auth-provider.tsx
features/auth/index.ts
infrastructure/repositories/mock/audit-log.mock-repository.ts
infrastructure/repositories/mock/notification.mock-repository.ts
components/navigation/notification-menu.tsx
components/navigation/user-menu.tsx
app/(dashboard)/users/page.tsx
app/(dashboard)/roles/page.tsx
app/(dashboard)/notifications/page.tsx
app/(dashboard)/settings/page.tsx
tests existing yang terpengaruh
docs/ARCHITECTURE.md
docs/DESIGN.md
docs/COMPONENTS.md
docs/DEVELOPMENT.md
docs/IMPLEMENTATION_PLAN.md
README.md
docs/specifications/phase-5-mock-auth-configuration.md
docs/specifications/phase-6-dashboard-system.md
phase-7 spec
```

### 16.8. Not Touched

```text
components/theme
components/ui existing primitives kecuali form
app/(auth)
app/(dashboard)/dashboard
app/(dashboard)/analytics
app/(dashboard)/reports
app/(dashboard)/files
app/(dashboard)/billing
app/(dashboard)/audit-logs
app/(dashboard)/support
features/dashboard
```

---

## 17. Testing

### 17.1. Unit Tests

`tests/unit/roles/role-key.test.ts`

- Custom key from name.
- Slug normalization.
- Duplicate suffix.
- Max length.
- Built-in reserved.
- Invalid key rejected.

`tests/unit/roles/permission-groups.test.ts`

- Semua 23 permission masuk tepat satu group.
- Tidak ada duplicate.
- Label valid.

`tests/unit/settings/settings-schema.test.ts`

- Defaults.
- Valid save/load.
- Invalid payload.
- Section merge.
- Storage error fallback.

`tests/unit/notifications/notification-preferences.test.ts`

- Defaults per user.
- Save/read user-specific.
- Invalid payload.
- Storage error.

`tests/unit/users/user-table.test.ts`

- Sorting mapping.
- Pagination mapping.
- Filter state reset.
- Row ids.

`tests/unit/profile/profile-schema.test.ts`

- Avatar URL optional.
- Name/email validation.
- Invalid URL.

`tests/unit/notifications/notification-events.test.ts`

- Emit/subscribe.
- Unsubscribe.

### 17.2. Integration Tests

`tests/integration/core/users.phase7.test.ts`

- Create with actor -> audit + notification.
- Update with actor -> audit + notification.
- Status with actor.
- Delete with actor.
- Without actor no side effects.
- Delete demo user conflict.
- Self delete conflict.
- Delete conflict with notifications/audit logs.
- Bulk status helper.

`tests/integration/core/roles.phase7.test.ts`

- Create custom role key.
- Duplicate name/key.
- Update permissions.
- Super Admin update/delete conflict.
- Built-in delete conflict.
- Custom delete with assigned user conflict.
- Custom delete unused success.
- User count.
- Side effects.

`tests/integration/core/settings.test.ts`

- localStorage fake load/save.
- Section merge.
- Audit log created with actor.
- No notification.
- Storage error.

`tests/integration/core/notifications.phase7.test.ts`

- List current user only.
- Mark read own.
- Reject other user.
- Mark all own.
- Delete own.
- Preferences per user.

`tests/integration/auth/profile-session.test.ts`

- Profile update builds AuthUser.
- AuthService updateSessionUser persists.
- Expiry unchanged.
- Invalid session error.
- Demo login unchanged after profile edit.
- Demo user delete protection.

`tests/integration/core/role-key-auth.test.ts`

- authUserSchema accepts built-in and custom key.
- hasRole custom.
- RoleKey schema.
- Demo fixture roles built-in.

### 17.3. Browser QA

- Login 5 akun.
- Users list 50, pagination, search, status/role filter, sort.
- Create user, detail, edit, status, delete new user.
- Duplicate email error.
- Delete demo user/self conflict.
- Bulk status.
- Permission per role: Viewer read-only, Staff read users, Manager update users, Admin delete users, Super all.
- Roles list 6, custom role create.
- Permission matrix, edit, Super Admin immutable.
- Custom role delete blocked if assigned, success if unused.
- User role assignment custom.
- Role key format.
- Profile update name/email/avatar, header sync.
- Password simulation, sessions, connected accounts.
- Settings General/Security/Notifications save localStorage, non-admin read-only.
- Appearance works.
- Notification center user-only, read, mark all, delete, prefs.
- Notification menu count/list/event.
- Empty/no-results/error state.
- 320, 390, 768, 1024, 1440.
- Light/dark.
- No console errors.
- Auth/dashboard Phase 5/6 tetap berfungsi.

### 17.4. Quality Gate

```bash
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
```

Tidak ada RTL, Playwright, atau E2E baru.

---

## 18. Implementation Order

1. Install TanStack Table, RHF, resolvers.
2. Tambah DataTable foundation dan Form primitives.
3. Migrasi RoleKey custom dan auth schema.
4. Tambah AuthService/AuthProvider session user update.
5. Tambah AuditLogRepository/Service create.
6. Tambah NotificationRepository/Service create.
7. Update UserService mutation context, side effects, demo/self guard.
8. Update RoleService create custom, list counts, immutability, side effects.
9. Update container services.
10. Users pages/components/hooks.
11. Roles pages/components/hooks.
12. Profile service/components.
13. Settings repository/service/layout/forms.
14. Notification preferences/center/menu/events.
15. PermissionRouteGuard dan route integration.
16. Tests.
17. Browser QA.
18. Docs/status.
19. Quality gate.

---

## 19. Verification & Acceptance

### 19.1. Acceptance Mapping

| Phase 7 Task                              | Bukti                                              |
| ----------------------------------------- | -------------------------------------------------- |
| Features users                            | UserManagement dan routes                          |
| User table/form/detail/status             | UserTable, UserForm, UserDetail, badges            |
| Search/filter/bulk action                 | DataTable toolbar, selection, bulk status          |
| Features roles                            | RoleManagement dan routes                          |
| Role table/form/matrix                    | RoleTable, RoleForm, PermissionMatrix              |
| User-role assignment                      | Role select di user form, role user count          |
| Features profile                          | Profile page dan components                        |
| Profile data/avatar/password              | ProfileForm, Avatar, simulated change password     |
| Active sessions/accounts                  | Current session dan connected accounts empty state |
| Features settings                         | Settings layout dan lima halaman                   |
| General/Appearance/Security/Notifications | Forms dan ThemeCustomizer                          |
| Features notifications                    | NotificationCenter, preferences, menu              |
| Notification read/unread                  | Actions dan tests                                  |
| Routes core                               | Semua route tabel Phase 7                          |
| Registry integration                      | Module permission dan navigation tetap             |
| Loading/empty/error                       | Section 14                                         |
| Permission-aware action                   | Section 13 matrix                                  |
| DataTable/RHF foundation                  | Section 5                                          |
| Audit/notification side effects           | Section 12                                         |

### 19.2. Acceptance Checklist

- [ ] Users CRUD berfungsi.
- [ ] Search, filter, sort, pagination berfungsi.
- [ ] Bulk status berfungsi.
- [ ] Role/permission matrix berfungsi.
- [ ] Custom role dibuat dengan key otomatis.
- [ ] Super Admin immutable.
- [ ] User-role assignment berfungsi.
- [ ] Profile edit sync ke session dan UserMenu.
- [ ] Avatar URL dan fallback initials bekerja.
- [ ] Password/2FA simulation jujur.
- [ ] Active sessions current only.
- [ ] Connected accounts empty state.
- [ ] General/Security/Notification settings tersimpan.
- [ ] Appearance tetap berfungsi.
- [ ] Settings non-admin read-only sesuai permission.
- [ ] Notification center current user only.
- [ ] Mark read/all/delete sesuai permission.
- [ ] Notification preferences per user.
- [ ] Notification menu current user.
- [ ] Audit log dan actor notification tercatat.
- [ ] Demo login tetap berfungsi.
- [ ] Demo users tidak bisa dihapus.
- [ ] Permission-aware UI konsisten.
- [ ] Responsive 320-1440.
- [ ] Light/dark.
- [ ] Keyboard dan focus.
- [ ] No console error.
- [ ] Quality gate lulus.

---

## 20. Documentation Updates

| Dokumen                              | Perubahan                                                                   |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `ARCHITECTURE.md`                    | RHF/TanStack, role key custom, auth coherence, settings store, side effects |
| `DESIGN.md`                          | Data table, settings layout, profile, notification center                   |
| `COMPONENTS.md`                      | DataTable, Form, Users, Roles, Profile, Settings, Notifications             |
| `DEVELOPMENT.md`                     | DataTable/RHF workflow, role key, settings, notification preferences        |
| `IMPLEMENTATION_PLAN.md`             | Phase 7 status, snapshot, tasks, change log                                 |
| `README.md`                          | Phase 7 status, routes, limitations                                         |
| `phase-5-mock-auth-configuration.md` | Custom RoleKey, session update, auth demo limitations                       |
| `phase-6-dashboard-system.md`        | Catatan bahwa DataTable/RHF Phase 9 dimulai Phase 7 jika relevan            |

---

## 21. Risks & Trade-offs

| Risiko                         | Dampak                                     | Mitigasi                                      |
| ------------------------------ | ------------------------------------------ | --------------------------------------------- |
| Auth fixed vs DB changes       | Role/email edit tidak mengubah login demo  | Note UI dan docs; demo account protected      |
| Custom role no login           | User custom role tidak punya akun demo     | Dijelaskan; admin hanya assign data           |
| Demo user delete protection    | User fixture tidak bisa dihapus            | UI conflict message; data lain tetap editable |
| Role Super Admin immutable     | Tidak bisa mengubah permission Super Admin | Mencegah lockout; perubahan role lain tetap   |
| RHF/TanStack early             | Phase 7 lebih besar dari phase plan        | Fondasi reusable; Phase 9 tidak rebuild       |
| TanStack Table v9 API baru     | Implementasi berbeda dari v8               | Ikuti docs v9 `useTable`/`tableFeatures`      |
| Settings not applied           | App name/logo hanya preview                | Notice di UI; AppConfig tetap source          |
| Notification preferences no-op | Preferensi tidak memfilter fixture         | Honest notice                                 |
| Side effects best-effort       | Audit/notification gagal tanpa rollback    | Mock stabil; docs; tests                      |
| LocalStorage XSS               | Settings/pref bisa dibaca script           | Bukan data sensitif; demo                     |
| Bulk status partial            | Sebagian user gagal                        | Report success/failure; refresh               |
| Delete constraints             | User/role with refs tidak bisa dihapus     | Explain conflict; use inactive/status         |
| Mobile table                   | Data padat sulit di 320                    | Mobile card list; no page overflow            |
| Notification menu consistency  | Halaman dan menu bisa beda                 | Custom event refresh                          |
| Session stale after role edit  | Permission belum berubah                   | Re-login notice                               |
| Profile email login mismatch   | Login demo tetap email fixture             | Demo notice                                   |
| Settings form permission       | Role read-only mungkin bingung             | Explicit read-only banner                     |
| Page count growth              | Core modules besar                         | Bounded scope; advanced table/export Phase 9  |

---

## 22. Implementation Notes

**Status:** Implemented - Verified (2026-12-10).

### 22.1. Delivered

- TanStack Table 9.3.1 dengan `tableFeatures`, `useTable`, manual pagination/sorting, row selection, mobile rows, loading/empty/no-result/error.
- React Hook Form 7.93.0, resolvers 7.0.13, Zod 4, `components/ui/form.tsx`, visible labels, inline field errors, root errors.
- Users list, create, detail/edit, status, delete, search, filter, sort, pagination, bulk status, demo/self delete guards.
- Roles list with user counts, custom role key generation, edit, permission matrix, Super Admin immutability, custom role delete constraints.
- Profile edit with avatar URL, session sync via `AuthService.updateSessionUser`, avatar fallback, simulated password change, current session only, connected accounts empty state.
- Settings layout with General, Appearance, Security, Notifications, Profile; workspace settings in `uad-workspace-settings-v1`.
- Notification center current-user only, read/all/delete, personal preferences in `uad-notification-preferences-v1`, active NotificationMenu with unread count, event refresh, mark all.
- Audit `create`/`record`, notification `create`, owner-scoped notification methods, user/role actor receipt side effects, settings audit only.
- `PermissionRouteGuard`, action-level `PermissionGate`, users `?roleId=` filter, breadcrumbs for create/detail/settings subpages.
- Tests: 221 unit/integration.

### 22.2. Implementation Details

- `DataTableColumn<T>` uses `ColumnDef<DataTableFeatures, TData, any>` internally because TanStack v9 keeps cell value generic invariant. Feature columns stay typed; the `any` is confined to the shared table adapter.
- DataTable owns pagination/sorting/selection state wiring; pages own search/filter state and reset `pageIndex` to 0.
- `RoleService` constructor keeps notification/audit repositories optional for Phase 4 test compatibility. Container passes both.
- Settings update methods are synchronous because the repository is localStorage. Audit write is best-effort and fire-and-forget.
- Profile updates call `UserService.update` without actor context, so no CRUD audit or actor receipt is created for personal profile edits.
- Demo users `usr_0001` to `usr_0005` are protected by a shared `isDemoUser` guard. Self delete is blocked by actor ID.
- Notification preferences are stored per user ID; invalid entries fall back to defaults.
- Notification menu refreshes on open and on `uad:notifications-changed`.

### 22.3. Deviations

- `DataTableToolbar` is a slot (`toolbar`) rather than a standalone component. Users, roles, and notifications provide their own toolbars.
- `DataTableBulkBar` replaces the planned generic `BulkActionBar`.
- Role create uses `/roles/new`; role update does not accept `key`.
- Settings storage and notification preferences are localStorage only, not MockDatabase.
- No bulk delete, no advanced table controls, no real credential change, no real 2FA, no OAuth.
- Demo database persistence default remains `memory`; full page reload resets MockDatabase while auth/session and localStorage settings persist.

### 22.4. Verification

- `bun run format:check` pass.
- `bun run lint` pass.
- `bun run typecheck` pass.
- `bun run test` pass, 221 tests.
- `bun run build` pass.
- Browser QA: 5 roles, CRUD users, duplicate email, bulk status, demo/self delete conflict, custom role key, permission matrix, Super Admin immutable, role delete constraints, profile header sync, settings persistence, notification read/all/delete/preferences, notification menu, permission read-only, 320/390/768/1024/1440, light/dark, no console error.

**Catatan Phase 8:** Permission catalog bertambah menjadi 25 dengan `support.create` dan `support.update`. Advanced modules memakai DataTable, form RHF/Zod, dan audit side effect Phase 7.

---

**Status spec:** Implemented - Verified.
