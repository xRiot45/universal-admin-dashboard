# Phase 4 - Core Infrastructure Technical Specification

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Phase 4 Core Infrastructure Technical Specification                                                                                                                                                                  |
| Produk              | Universal Admin Dashboard                                                                                                                                                                                            |
| Versi dokumen       | 1.0.0                                                                                                                                                                                                                |
| Versi produk        | 0.0.1                                                                                                                                                                                                                |
| Status              | Implemented - Verified                                                                                                                                                                                               |
| Bahasa              | Indonesia                                                                                                                                                                                                            |
| Terakhir diperbarui | 2026-12-08                                                                                                                                                                                                           |
| Phase               | 4 - Core Infrastructure                                                                                                                                                                                              |
| Dokumen terkait     | [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [DEVELOPMENT.md](../DEVELOPMENT.md), [PRD.md](../PRD.md), [phase-3-application-shell.md](./phase-3-application-shell.md) |

Dokumen ini adalah spesifikasi teknis Phase 4. Implementasi tidak boleh menyimpang tanpa memperbarui spec ini dan dokumen terkait.

## Daftar Isi

1. Decision Log
2. Scope & Non-Goals
3. Baseline Codebase
4. Architecture Overview
5. Shared Contracts
6. Domain Models
7. Permission Catalog
8. Relasi & Referential Integrity
9. Query Semantics
10. Error Model
11. Environment Configuration
12. Mock Database
13. Persistence
14. Fixtures
15. Repository Layer
16. Service Layer
17. Composition Root & Provider
18. Zod Schema Strategy
19. Reset
20. File Plan
21. Testing
22. Implementation Order
23. Verification & Acceptance
24. Documentation Updates
25. Risks & Trade-offs
26. Phase 5 Integration Note

---

## 1. Decision Log

| Topik             | Keputusan                                                                              |
| ----------------- | -------------------------------------------------------------------------------------- |
| Domain            | Users, roles, notifications, audit logs                                                |
| Store             | Central typed mock database di client                                                  |
| Persistence       | Memory default; localStorage opt-in via `NEXT_PUBLIC_MOCK_PERSISTENCE`                 |
| Composition       | `createAppContainer()` + `CompositionProvider` + `useServices`                         |
| Data source       | Server layout membaca `DATA_SOURCE`, lalu mengirim prop ke provider                    |
| Contract location | Feature-first di `features/<domain>/`                                                  |
| Sort              | `SortParams[]` sejak awal                                                              |
| Error             | `AppError extends Error` + `toAppError(unknown)`                                       |
| Zod               | Env, persistence, input 4 domain, validasi fixture di test                             |
| Reset             | Mock dataset saja; theme, sidebar, auth tidak disentuh                                 |
| API adapter       | Mock only; `DATA_SOURCE=api` gagal dengan error jelas                                  |
| Fixture           | Handcrafted, `DEMO_NOW`, ID prefix + sequence                                          |
| Fixture volume    | 50 users, 6 roles, 30 notifications, 60 audit logs                                     |
| Env               | Strict untuk nilai invalid/wajib; default aman untuk konfigurasi demo                  |
| Test              | Vitest unit + integration; tanpa RTL dan Playwright                                    |
| Permission        | Katalog untuk seluruh modul navigasi                                                   |
| Role keenam       | `Auditor`                                                                              |
| Relasi            | ID + referential integrity                                                             |
| Operasi repo      | Users CRUD + status; roles CRUD; notifications read/read-state/delete; audit read-only |
| Hooks/UI          | Tidak ada hooks domain atau UI baru di Phase 4                                         |

---

## 2. Scope & Non-Goals

### 2.1. Scope

- Shared data contracts.
- `AppError` dan error mapping.
- Environment schema dan split server/client.
- Domain types, schema, repository contracts, dan services untuk 4 domain.
- Permission catalog.
- Central typed mock database.
- Deterministic fixture untuk 4 domain.
- Mock repositories.
- Persistence adapter memory dan localStorage.
- Reset mock data.
- Composition root dan client provider.
- Integration provider di dashboard layout.
- Vitest unit dan integration test.
- Dokumentasi kontrak data.

### 2.2. Non-Goals

- UI modul users, roles, notifications, atau audit logs.
- Feature hooks dan React Query.
- Auth, session, dan permission helper.
- Route guard.
- Bulk action.
- Advanced table.
- Analytics, reports, files, billing, dan support contracts.
- API repository atau HTTP client.
- API response mapper.
- Cross-tab synchronization.
- Service worker atau offline persistence.
- IndexedDB.
- i18n.
- Component test, RTL, dan Playwright.
- Perubahan visual shell Phase 3.

---

## 3. Baseline Codebase

| Item           | Kondisi                                          |
| -------------- | ------------------------------------------------ |
| Framework      | Next.js 16.4.6 App Router                        |
| React          | 19.3.1                                           |
| UI             | Phase 2 design system + Phase 3 app shell        |
| Data layer     | Belum ada                                        |
| Domain feature | Hanya `.gitkeep`                                 |
| Infrastructure | Hanya `.gitkeep`                                 |
| Composition    | Navigation registry Phase 3                      |
| State          | Zustand untuk sidebar mobile dan command palette |
| Validation     | Belum ada Zod direct dependency                  |
| Environment    | `.env.example` ada, validator belum ada          |
| Test           | Vitest, 40 unit test Phase 2/3                   |
| API            | Belum ada                                        |

Aturan baseline:

- Phase 3 shell tidak diubah secara visual.
- `components/ui` tidak disentuh.
- Tidak menambah dependency selain `zod` dan `server-only`.
- Tidak membuat API client.
- Tidak membuat UI atau hooks domain.

---

## 4. Architecture Overview

### 4.1. Layer Boundary

```text
app/(dashboard)/layout.tsx
        │
        ▼
CompositionProvider
        │
        ▼
AppContainer
├── UserService
├── RoleService
├── NotificationService
└── AuditLogService
        │
        ▼
Repository interface
        │
        ▼
Mock repository
        │
        ▼
MockDatabase
├── users
├── roles
├── notifications
├── auditLogs
└── sequences
        │
        ▼
Persistence adapter
├── Noop (memory)
└── localStorage
```

Aturan:

- Page dan component tidak boleh mengimpor dataset atau mock store.
- Feature hanya bergantung pada repository contract.
- Repository implementation berada di `infrastructure`.
- Service bergantung pada repository interface, bukan implementation.
- Composition root adalah satu-satunya tempat yang memilih implementasi.
- Mock database adalah satu sumber kebenaran untuk 4 domain.

### 4.2. Data Flow

Read:

```text
Hook/UI (future)
  -> Service
  -> Repository interface
  -> Mock repository
  -> MockDatabase snapshot
  -> PaginatedResult
```

Write:

```text
Hook/UI (future)
  -> Service (Zod validation + business rules)
  -> Repository interface
  -> Mock repository
  -> MockDatabase.mutate()
  -> referential integrity validation
  -> persistence save
  -> subscriber notification
```

Phase 4 berhenti pada service dan integration test. Tidak ada hook/UI yang memakai flow ini.

---

## 5. Shared Contracts

File: `lib/types/data.ts`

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

export type DataSource = "mock" | "api"
export type MockPersistenceMode = "memory" | "local"
```

Aturan:

- `page` 1-based.
- `pageSize` default 10, minimum 1, maximum 100.
- `total` adalah jumlah baris setelah filter.
- `totalPages = Math.ceil(total / pageSize)`, bernilai 0 jika `total = 0`.
- `data` adalah halaman yang sudah di-sort dan dipotong.
- `SortParams[]` diterapkan berurutan.
- `DataSource` hanya `"mock"` yang didukung Phase 4.

---

## 6. Domain Models

### 6.1. User

File: `features/users/types/user.types.ts`

```ts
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
  roleId?: string
  status?: UserStatus
}

export interface CreateUserInput {
  name: string
  email: string
  roleId: string
  status?: UserStatus
}

export type UpdateUserInput = Partial<CreateUserInput>
```

Aturan:

- `email` disimpan lowercase dan unik secara case-insensitive.
- `roleId` harus mereferensikan role yang ada.
- `status` default `"active"`.
- `avatar` adalah URL atau path opsional.
- Timestamp memakai ISO 8601 dengan `Z`.

Repository contract:

```ts
export interface UserRepository {
  findAll(
    filters: UserFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<User>>

  findById(id: string): Promise<User | null>
  create(input: CreateUserInput): Promise<User>
  update(id: string, input: UpdateUserInput): Promise<User>
  delete(id: string): Promise<void>
}
```

### 6.2. Role & Permission

File: `features/roles/types/role.types.ts`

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
  "settings.update",
] as const

export type Permission = (typeof PERMISSIONS)[number]

export interface Role {
  id: string
  name: string
  description: string
  permissions: Permission[]
  createdAt: string
  updatedAt: string
}

export interface RoleFilters {
  search?: string
  permission?: Permission
}

export interface CreateRoleInput {
  name: string
  description?: string
  permissions: Permission[]
}

export type UpdateRoleInput = Partial<CreateRoleInput>
```

Aturan:

- Nama role unik secara case-insensitive.
- Permission harus berasal dari katalog.
- Permission duplikat ditolak oleh schema.
- Minimal satu permission per role.
- Role `Auditor` ditambahkan sebagai role keenam.

Repository contract:

```ts
export interface RoleRepository {
  findAll(
    filters: RoleFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Role>>

  findById(id: string): Promise<Role | null>
  create(input: CreateRoleInput): Promise<Role>
  update(id: string, input: UpdateRoleInput): Promise<Role>
  delete(id: string): Promise<void>
}
```

### 6.3. Notification

File: `features/notifications/types/notification.types.ts`

```ts
export type NotificationCategory =
  "system" | "account" | "billing" | "security" | "support"

export interface Notification {
  id: string
  userId: string
  category: NotificationCategory
  title: string
  message: string
  read: boolean
  readAt?: string
  href?: string
  createdAt: string
}

export interface NotificationFilters {
  search?: string
  userId?: string
  category?: NotificationCategory
  read?: boolean
}
```

Repository contract:

```ts
export interface NotificationRepository {
  findAll(
    filters: NotificationFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<Notification>>

  findById(id: string): Promise<Notification | null>
  markRead(id: string): Promise<Notification>
  markAllRead(userId?: string): Promise<number>
  unreadCount(userId?: string): Promise<number>
  delete(id: string): Promise<void>
}
```

Aturan:

- `markRead` idempotent.
- `markAllRead` mengembalikan jumlah record yang berubah.
- `readAt` diisi saat pertama kali ditandai read.
- `userId` harus mereferensikan user yang ada.
- `href` opsional dan harus path internal atau URL valid.

### 6.4. Audit Log

File: `features/audit-logs/types/audit-log.types.ts`

```ts
export interface AuditLog {
  id: string
  actorId: string
  action: string
  entityType: string
  entityId: string
  summary: string
  metadata?: Record<string, unknown>
  createdAt: string
}

export interface AuditLogFilters {
  search?: string
  actorId?: string
  action?: string
  entityType?: string
  from?: string
  to?: string
}
```

Repository contract:

```ts
export interface AuditLogRepository {
  findAll(
    filters: AuditLogFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<AuditLog>>

  findById(id: string): Promise<AuditLog | null>
}
```

Aturan:

- Audit log read-only di Phase 4.
- `actorId` harus mereferensikan user yang ada.
- `metadata` harus JSON-compatible.
- `from` dan `to` adalah ISO timestamp, inklusif.

---

## 7. Permission Catalog

Katalog final:

| Permission             | Modul         |
| ---------------------- | ------------- |
| `dashboard.read`       | Dashboard     |
| `users.read`           | Users         |
| `users.create`         | Users         |
| `users.update`         | Users         |
| `users.delete`         | Users         |
| `roles.read`           | Roles         |
| `roles.create`         | Roles         |
| `roles.update`         | Roles         |
| `roles.delete`         | Roles         |
| `analytics.read`       | Analytics     |
| `reports.read`         | Reports       |
| `reports.export`       | Reports       |
| `files.read`           | Files         |
| `files.upload`         | Files         |
| `files.delete`         | Files         |
| `billing.read`         | Billing       |
| `audit_logs.read`      | Audit Logs    |
| `support.read`         | Support       |
| `notifications.read`   | Notifications |
| `notifications.update` | Notifications |
| `notifications.delete` | Notifications |
| `settings.update`      | Settings      |

Role fixture matrix:

| Role        | Permission                                                                                                                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Super Admin | Semua permission                                                                                                                                                                             |
| Admin       | Semua kecuali `roles.delete`                                                                                                                                                                 |
| Manager     | `dashboard.read`, `users.read`, `users.update`, `roles.read`, `analytics.read`, `reports.read`, `reports.export`, `files.read`, `notifications.read`, `notifications.update`, `support.read` |
| Staff       | `dashboard.read`, `users.read`, `files.read`, `files.upload`, `notifications.read`, `notifications.update`, `support.read`                                                                   |
| Viewer      | `dashboard.read`, `users.read`, `analytics.read`, `reports.read`, `files.read`, `billing.read`, `audit_logs.read`, `support.read`, `notifications.read`                                      |
| Auditor     | `users.read`, `reports.read`, `audit_logs.read`                                                                                                                                              |

Aturan:

- Phase 5 memakai katalog ini untuk `can`, `hasRole`, dan filtering navigasi.
- Permission frontend hanya mengatur tampilan.
- Backend tetap wajib melakukan authorization saat integrasi nyata.

---

## 8. Relasi & Referential Integrity

Relasi:

```text
Role 1 ─── n User
User 1 ─── n Notification
User 1 ─── n AuditLog (actor)
```

Aturan:

- `User.roleId` harus ada di `roles`.
- `Notification.userId` harus ada di `users`.
- `AuditLog.actorId` harus ada di `users`.
- ID unik per collection.
- Email user unik case-insensitive.
- Nama role unik case-insensitive.
- Permission role unik dan valid.
- Referential integrity divalidasi sebelum snapshot baru di-commit.
- Mutasi yang melanggar integrity harus rollback.

Delete behavior:

- Role tidak boleh dihapus jika masih dipakai user. Error `CONFLICT`.
- User tidak boleh dihapus jika masih punya notification atau audit log. Error `CONFLICT`.
- User yang tidak lagi aktif harus memakai status `"inactive"`, bukan delete.
- Audit log tidak boleh dihapus dari UI Phase 4.

---

## 9. Query Semantics

File: `lib/utils/query.ts`

```ts
export function normalizePagination(
  input?: Partial<PaginationParams>
): PaginationParams

export function applySort<T extends { id: string }>(
  items: T[],
  sort: SortParams[] | undefined,
  allowedFields: ReadonlySet<string>,
  defaultSort: SortParams[]
): T[]

export function paginate<T>(
  items: T[],
  pagination: PaginationParams
): PaginatedResult<T>

export function matchesSearch(
  values: Array<string | null | undefined>,
  query: string | undefined
): boolean
```

### 9.1. Pagination

- `page` default 1.
- `pageSize` default 10.
- `pageSize` maximum 100.
- Nilai non-integer dibulatkan ke integer terdekat.
- Nilai di bawah minimum di-clamp.
- Halaman di luar range menghasilkan `data: []`.
- `total` tetap jumlah data setelah filter.

### 9.2. Sorting

- Sort diterapkan berurutan.
- Field harus ada di allowlist repository.
- Field tidak dikenal menghasilkan `VALIDATION_ERROR`.
- String dibandingkan case-insensitive.
- `null` dan `undefined` selalu di akhir.
- Tie-breaker final adalah `id` ascending agar deterministik.
- Default sort:
  - Users: `createdAt desc`
  - Roles: `name asc`
  - Notifications: `createdAt desc`
  - Audit logs: `createdAt desc`

### 9.3. Search

- Search di-trim dan di-lowercase.
- Search kosong berarti tidak memfilter.
- Search memakai substring, bukan fuzzy.
- Field search per domain:
  - Users: `name`, `email`
  - Roles: `name`, `description`
  - Notifications: `title`, `message`
  - Audit logs: `summary`, `action`, `entityType`

### 9.4. Filter

- Filter exact untuk ID, enum, dan boolean.
- Filter permission role memakai `includes`.
- Filter tanggal audit log inklusif.
- Filter digabung dengan AND.

---

## 10. Error Model

File: `lib/types/errors.ts`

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

export interface AppErrorOptions {
  code: AppErrorCode
  message: string
  details?: unknown
  cause?: unknown
}

export class AppError extends Error {
  readonly code: AppErrorCode
  readonly details?: unknown

  constructor(options: AppErrorOptions)
}

export function isAppError(value: unknown): value is AppError

export function toAppError(error: unknown): AppError
```

Mapping:

| Input      | Hasil                                           |
| ---------- | ----------------------------------------------- |
| `AppError` | Dikembalikan apa adanya                         |
| `ZodError` | `VALIDATION_ERROR`, details berisi issues       |
| `Error`    | `UNKNOWN`, cause disimpan, pesan publik generik |
| `unknown`  | `UNKNOWN`, pesan publik generik                 |

Aturan:

- Jangan menampilkan stack trace ke pengguna.
- `details` harus JSON-compatible.
- `cause` tidak dikirim ke UI.
- Repository dan service melempar `AppError`.
- Hook dan error boundary memakai `toAppError` saat menerima `unknown`.
- `CONFIG_ERROR` dipakai untuk konfigurasi yang tidak didukung.
- `STORAGE_ERROR` dipakai untuk kegagalan adapter yang bersifat fatal. Save failure non-fatal tidak melempar error.

---

## 11. Environment Configuration

### 11.1. Files

```text
lib/config/
├── env.schema.ts
├── env.server.ts
└── env.client.ts
```

- `env.schema.ts`: schema Zod murni dan parser yang bisa dites tanpa `server-only`.
- `env.server.ts`: `import "server-only"`, parse `process.env`, export `serverEnv`.
- `env.client.ts`: parse `NEXT_PUBLIC_*`, export `clientEnv`.

### 11.2. Server Schema

```ts
export const serverEnvSchema = z
  .object({
    DATA_SOURCE: z.enum(["mock", "api"]).default("mock"),
    API_BASE_URL: z.url().or(z.literal("")).default(""),
    API_TIMEOUT: z.coerce.number().int().positive().max(120000).default(10000),
  })
  .superRefine((value, context) => {
    if (value.DATA_SOURCE === "api" && !value.API_BASE_URL) {
      context.addIssue({
        code: "custom",
        path: ["API_BASE_URL"],
        message: "API_BASE_URL is required when DATA_SOURCE is api.",
      })
    }
  })
```

### 11.3. Client Schema

```ts
export const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().min(1).default("Universal Admin Dashboard"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
  NEXT_PUBLIC_APP_ENV: z
    .enum(["development", "staging", "production"])
    .default("development"),
  NEXT_PUBLIC_MOCK_PERSISTENCE: z.enum(["memory", "local"]).default("memory"),
})
```

### 11.4. Behavior

- Nilai invalid selalu gagal, di semua environment.
- Production tidak memakai fallback untuk nilai yang wajib.
- Konfigurasi demo non-secret tetap punya default aman agar clean build tidak gagal.
- `API_BASE_URL` hanya wajib jika `DATA_SOURCE="api"`.
- `DATA_SOURCE="api"` lolos schema, tetapi container Phase 4 menolak dengan `CONFIG_ERROR`.
- `NEXT_PUBLIC_MOCK_PERSISTENCE` default `"memory"`.
- Jangan mencetak nilai env ke log.
- `env.server.ts` tidak boleh diimpor Client Component.
- Test mengimpor `env.schema.ts`, bukan `env.server.ts`, agar tidak memicu `server-only`.

---

## 12. Mock Database

### 12.1. Snapshot

File: `infrastructure/mock/store/mock-database.types.ts`

```ts
export type MockCollectionName =
  "users" | "roles" | "notifications" | "auditLogs"

export interface MockDatabaseSnapshot {
  users: User[]
  roles: Role[]
  notifications: Notification[]
  auditLogs: AuditLog[]
  sequences: Record<MockCollectionName, number>
}
```

### 12.2. MockDatabase API

File: `infrastructure/mock/store/mock-database.ts`

```ts
export interface MockDatabaseOptions {
  initialSnapshot: MockDatabaseSnapshot
  persistence: MockPersistenceAdapter
  clock: Clock
}

export class MockDatabase {
  getSnapshot(): Readonly<MockDatabaseSnapshot>

  subscribe(listener: () => void): () => void

  mutate(mutator: (draft: MockDatabaseSnapshot) => void): void

  loadFromPersistence(): boolean

  reset(): void
}
```

Behavior:

- `getSnapshot` mengembalikan snapshot stabil sampai mutasi berikutnya.
- `subscribe` dipakai future hooks dengan `useSyncExternalStore`.
- `mutate`:
  1. Clone snapshot dengan `structuredClone`.
  2. Jalankan mutator pada clone.
  3. Validasi referential integrity.
  4. Simpan ke persistence.
  5. Ganti snapshot.
  6. Notifikasi subscriber.
- Jika validasi gagal, snapshot lama tidak berubah.
- Jika persistence save gagal, mutasi tetap berlaku di memory.
- `loadFromPersistence`:
  - Memory mode: no-op, return false.
  - Local mode: baca payload, validasi, ganti snapshot jika valid.
  - Payload invalid: clear key, return false.
- `reset`:
  1. Buat snapshot baru dari fixture.
  2. Reset sequences.
  3. Clear persistence.
  4. Ganti snapshot.
  5. Notifikasi subscriber.

### 12.3. ID Generator

File: `infrastructure/mock/store/next-id.ts`

```ts
export function nextId(
  draft: MockDatabaseSnapshot,
  collection: MockCollectionName,
  prefix: string
): string
```

Aturan:

- Sequence disimpan di `snapshot.sequences`.
- Format: `<prefix>_<4 digit sequence>`.
- Prefix:
  - users: `usr`
  - roles: `role`
  - notifications: `ntf`
  - auditLogs: `log`
- Fixture users memakai `usr_0001` sampai `usr_0050`.
- Record baru memakai `usr_0051`, dan seterusnya.
- Reset mengembalikan sequence ke jumlah fixture.

### 12.4. Clock

File: `lib/utils/clock.ts`

```ts
export interface Clock {
  now(): Date
}

export const systemClock: Clock
export function fixedClock(iso: string): Clock
```

Aturan:

- Record baru memakai `clock.now().toISOString()`.
- Test memakai `fixedClock`.
- Fixture memakai `DEMO_NOW` dan offset tetap.
- Tidak memakai `Date.now()` langsung di service/repository.

---

## 13. Persistence

### 13.1. Adapter Contract

File: `infrastructure/mock/persistence/persistence.types.ts`

```ts
export interface MockPersistenceAdapter {
  load(): MockDatabaseSnapshot | null
  save(snapshot: MockDatabaseSnapshot): void
  clear(): void
}
```

Implementasi:

- `NoopPersistenceAdapter`
- `LocalStoragePersistenceAdapter`

### 13.2. Local Storage

- Key: `uad-mock-v1`.
- Payload:

```ts
interface StoredMockSnapshot {
  version: 1
  savedAt: string
  data: MockDatabaseSnapshot
}
```

Aturan:

- Baca hanya di client.
- Validasi version, schema, unique ID, unique email, unique role name, dan referential integrity.
- Payload invalid dihapus, lalu fallback ke fixture.
- Save failure tidak menggagalkan mutasi.
- Reset menghapus key.
- Tidak ada sinkronisasi antar-tab di Phase 4.
- Jangan menyimpan credential, token, atau data sensitif.

### 13.3. Storage Injection

`LocalStoragePersistenceAdapter` menerima `StorageLike` opsional agar bisa dites tanpa browser.

```ts
export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}
```

---

## 14. Fixtures

### 14.1. Determinism

- `DEMO_NOW = "2026-12-08T09:00:00.000Z"`.
- Semua timestamp fixture dihitung dari `DEMO_NOW` dengan offset tetap.
- Tidak ada `Math.random()`.
- Tidak ada `Date.now()` di fixture.
- ID stabil dan berurutan.
- Relasi konsisten.

### 14.2. Counts

| Collection    | Count | ID range                  |
| ------------- | ----: | ------------------------- |
| Users         |    50 | `usr_0001` - `usr_0050`   |
| Roles         |     6 | `role_0001` - `role_0006` |
| Notifications |    30 | `ntf_0001` - `ntf_0030`   |
| Audit logs    |    60 | `log_0001` - `log_0060`   |

### 14.3. Data Rules

Users:

- 40 active.
- 4 inactive.
- 3 invited.
- 3 suspended.
- Email memakai `@example.com`.
- Role tersebar di 6 role.
- Nama fiktif, bukan data orang nyata.

Roles:

- 6 role sesuai matrix di §7.
- Nama role unik.
- Permission valid.

Notifications:

- 18 unread, 12 read.
- 5 kategori.
- Minimal 3 notification per user aktif yang dipakai di fixture.
- `href` mengarah ke route Phase 3 yang ada.

Audit logs:

- 60 record historis.
- Action contoh: `user.created`, `user.updated`, `role.updated`, `notification.marked_read`.
- Actor tersebar di user fixture.
- Metadata JSON-compatible.

### 14.4. Fixture API

File: `infrastructure/mock/fixtures/index.ts`

```ts
export const DEMO_NOW = "2026-12-08T09:00:00.000Z"

export function createInitialMockSnapshot(): MockDatabaseSnapshot
```

Aturan:

- Fungsi mengembalikan snapshot baru, bukan referensi global yang bisa dimutasi.
- Fixture divalidasi schema di test.
- Fixture divalidasi referential integrity di test dan saat load persistence.

---

## 15. Repository Layer

### 15.1. Mock Repository

File: `infrastructure/repositories/mock/*.mock-repository.ts`

Contoh:

```ts
export class MockUserRepository implements UserRepository {
  constructor(private readonly database: MockDatabase) {}

  async findAll(
    filters: UserFilters,
    pagination: PaginationParams,
    sort?: SortParams[]
  ): Promise<PaginatedResult<User>>
}
```

Aturan:

- Semua method `Promise` agar contract kompatibel dengan API repository.
- Query memakai helper di `lib/utils/query.ts`.
- Read memakai `database.getSnapshot()`.
- Write memakai `database.mutate()`.
- Repository tidak memanggil service.
- Repository tidak memvalidasi form; validasi input berada di service/schema.
- Repository tetap memeriksa keberadaan record untuk update/delete.
- Error memakai `AppError`.
- Sort field allowlist per repository.

Allowlist sort:

| Repository    | Fields                                              |
| ------------- | --------------------------------------------------- |
| Users         | `name`, `email`, `status`, `createdAt`, `updatedAt` |
| Roles         | `name`, `createdAt`, `updatedAt`                    |
| Notifications | `title`, `category`, `read`, `createdAt`            |
| Audit logs    | `action`, `entityType`, `createdAt`                 |

---

## 16. Service Layer

File: `features/<domain>/services/*.service.ts`

### 16.1. UserService

```ts
export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly roles: RoleRepository,
    private readonly notifications: NotificationRepository,
    private readonly auditLogs: AuditLogRepository
  ) {}
}
```

Methods:

- `list(filters, pagination, sort)`
- `getById(id)`
- `create(input)`
- `update(id, input)`
- `setStatus(id, status)`
- `delete(id)`

Business rules:

- Validate input dengan `createUserSchema` atau `updateUserSchema`.
- Normalisasi email lowercase.
- Email unik case-insensitive. Konflik menghasilkan `CONFLICT`.
- `roleId` harus ada. Jika tidak, `VALIDATION_ERROR`.
- `getById` yang tidak ditemukan menghasilkan `NOT_FOUND`.
- Delete ditolak jika notification atau audit log masih mereferensikan user. Error `CONFLICT`.
- `setStatus` memakai `update` dengan field status.

### 16.2. RoleService

```ts
export class RoleService {
  constructor(
    private readonly roles: RoleRepository,
    private readonly users: UserRepository
  ) {}
}
```

Methods:

- `list(filters, pagination, sort)`
- `getById(id)`
- `create(input)`
- `update(id, input)`
- `delete(id)`

Business rules:

- Validate input dengan `createRoleSchema` atau `updateRoleSchema`.
- Nama role unik case-insensitive. Konflik menghasilkan `CONFLICT`.
- Permission harus valid dan unik.
- `getById` yang tidak ditemukan menghasilkan `NOT_FOUND`.
- Delete ditolak jika masih ada user dengan `roleId` tersebut. Error `CONFLICT`.

### 16.3. NotificationService

```ts
export class NotificationService {
  constructor(private readonly notifications: NotificationRepository) {}
}
```

Methods:

- `list(filters, pagination, sort)`
- `getById(id)`
- `markRead(id)`
- `markAllRead(userId?)`
- `unreadCount(userId?)`
- `delete(id)`

Business rules:

- Mark read idempotent.
- `readAt` diisi saat pertama kali read.
- Delete record yang tidak ada menghasilkan `NOT_FOUND`.
- Tidak ada create notification di Phase 4.

### 16.4. AuditLogService

```ts
export class AuditLogService {
  constructor(private readonly auditLogs: AuditLogRepository) {}
}
```

Methods:

- `list(filters, pagination, sort)`
- `getById(id)`

Business rules:

- Read-only.
- `getById` yang tidak ditemukan menghasilkan `NOT_FOUND`.
- Tidak ada mutation.

---

## 17. Composition Root & Provider

### 17.1. Container

File: `composition/container.ts`

```ts
export interface CreateAppContainerOptions {
  dataSource: DataSource
  persistenceMode: MockPersistenceMode
  clock?: Clock
}

export interface AppServices {
  users: UserService
  roles: RoleService
  notifications: NotificationService
  auditLogs: AuditLogService
}

export interface AppContainer {
  services: AppServices
  database: MockDatabase
  reset(): void
}

export function createAppContainer(
  options: CreateAppContainerOptions
): AppContainer
```

Aturan:

- `dataSource="mock"` membuat mock database, mock repositories, dan services.
- `dataSource="api"` melempar `AppError` dengan code `CONFIG_ERROR`.
- Persistence mode `"memory"` memakai `NoopPersistenceAdapter`.
- Persistence mode `"local"` memakai `LocalStoragePersistenceAdapter`.
- Clock default `systemClock`.
- Tidak ada singleton module-level.
- Container baru membuat database baru.

### 17.2. Provider

File: `composition/providers.tsx`

```tsx
"use client"

export function CompositionProvider({
  dataSource,
  persistenceMode,
  children,
}: {
  dataSource: DataSource
  persistenceMode?: MockPersistenceMode
  children: React.ReactNode
})
```

Behavior:

- Container dibuat sekali dengan `React.useState(() => createAppContainer(...))`.
- `persistenceMode` default dari `clientEnv.NEXT_PUBLIC_MOCK_PERSISTENCE`.
- `React.useEffect` memanggil `database.loadFromPersistence()` setelah mount.
- Provider mengekspos `isHydrated`.
- Provider tidak merender data.
- Error container ditangkap route error boundary Phase 3.

### 17.3. Hooks

File: `composition/use-services.ts`

```ts
export function useComposition(): {
  container: AppContainer
  isHydrated: boolean
}

export function useServices(): AppServices
```

Aturan:

- Throw error jika dipakai di luar provider.
- `useServices` adalah satu-satunya akses UI ke service.
- Tidak ada hooks domain Phase 4.

### 17.4. Dashboard Layout

File: `app/(dashboard)/layout.tsx`

```tsx
import { CompositionProvider } from "@/composition/providers"
import { serverEnv } from "@/lib/config/env.server"

export default function DashboardLayout({ children }) {
  return (
    <CompositionProvider dataSource={serverEnv.DATA_SOURCE}>
      <AppShell>{children}</AppShell>
    </CompositionProvider>
  )
}
```

Aturan:

- `env.server.ts` hanya diimpor di Server Component.
- `dataSource` adalah prop serializable.
- Client tidak membaca env server.
- Tidak ada perubahan visual pada `AppShell`.

---

## 18. Zod Schema Strategy

File pattern:

```text
features/users/schemas/user.schema.ts
features/roles/schemas/role.schema.ts
features/notifications/schemas/notification.schema.ts
features/audit-logs/schemas/audit-log.schema.ts
```

Aturan:

- Schema domain memvalidasi input.
- `z.infer` dipakai untuk input type jika tidak menimbulkan duplikasi.
- Timestamp memakai `z.iso.datetime()` dan harus berakhir `Z`.
- Email memakai `z.email()`.
- Enum memakai `z.enum`.
- Permission memakai `z.enum(PERMISSIONS)`.
- `metadata` memakai `z.record(z.string(), z.unknown())`.
- Fixture divalidasi di test, bukan setiap render.
- Persistence divalidasi saat load.
- Root schema memakai `z.strictObject` untuk mencegah field tak dikenal.
- `createXSchema` dan `updateXSchema` terpisah.
- Error Zod dipetakan ke `AppError` `VALIDATION_ERROR`.

---

## 19. Reset

File: `infrastructure/mock/reset/reset-mock-data.ts`

```ts
export function resetMockData(database: MockDatabase): void
```

Aturan:

- Memanggil `database.reset()`.
- `AppContainer.reset()` memanggil fungsi ini.
- Mengembalikan seluruh collection ke fixture.
- Mengembalikan sequence ke initial.
- Menghapus localStorage key.
- Memberi notifikasi ke subscriber.
- Tidak menyentuh theme, sidebar, appearance, atau mock auth.
- Tidak menghapus data eksternal.
- Feedback UI ditunda ke Phase 7.

---

## 20. File Plan

### 20.1. Create

```text
lib/types/data.ts
lib/types/errors.ts
lib/utils/query.ts
lib/utils/clock.ts
lib/utils/validation.ts
lib/config/env.schema.ts
lib/config/env.server.ts
lib/config/env.client.ts

features/users/types/user.types.ts
features/users/schemas/user.schema.ts
features/users/repositories/user.repository.ts
features/users/services/user.service.ts
features/users/index.ts

features/roles/types/role.types.ts
features/roles/schemas/role.schema.ts
features/roles/repositories/role.repository.ts
features/roles/services/role.service.ts
features/roles/index.ts

features/notifications/types/notification.types.ts
features/notifications/schemas/notification.schema.ts
features/notifications/repositories/notification.repository.ts
features/notifications/services/notification.service.ts
features/notifications/index.ts

features/audit-logs/types/audit-log.types.ts
features/audit-logs/schemas/audit-log.schema.ts
features/audit-logs/repositories/audit-log.repository.ts
features/audit-logs/services/audit-log.service.ts
features/audit-logs/index.ts

infrastructure/mock/datasets/shared.ts
infrastructure/mock/datasets/users.mock.ts
infrastructure/mock/datasets/roles.mock.ts
infrastructure/mock/datasets/notifications.mock.ts
infrastructure/mock/datasets/audit-logs.mock.ts
infrastructure/mock/fixtures/index.ts
infrastructure/mock/store/mock-database.types.ts
infrastructure/mock/store/mock-database.ts
infrastructure/mock/store/next-id.ts
infrastructure/mock/store/referential-integrity.ts
infrastructure/mock/persistence/persistence.types.ts
infrastructure/mock/persistence/noop-persistence.ts
infrastructure/mock/persistence/local-storage-persistence.ts
infrastructure/mock/persistence/snapshot.schema.ts
infrastructure/mock/reset/reset-mock-data.ts

infrastructure/repositories/mock/user.mock-repository.ts
infrastructure/repositories/mock/role.mock-repository.ts
infrastructure/repositories/mock/notification.mock-repository.ts
infrastructure/repositories/mock/audit-log.mock-repository.ts

composition/container.ts
composition/providers.tsx
composition/use-services.ts
composition/index.ts
```

### 20.2. Modify

```text
app/(dashboard)/layout.tsx
package.json / bun.lock
.env.example
docs/ARCHITECTURE.md
docs/DEVELOPMENT.md
docs/IMPLEMENTATION_PLAN.md
README.md
```

### 20.3. Not Touched

```text
components/ui
components/layout
components/navigation
components/theme
app/(dashboard)/*/page.tsx
app/design-system/page.tsx
```

---

## 21. Testing

### 21.1. Unit Tests

```text
tests/unit/core/data-query.test.ts
tests/unit/core/errors.test.ts
tests/unit/core/env.test.ts
tests/unit/core/clock-id.test.ts
tests/unit/core/schemas.test.ts
```

Cases:

- Pagination defaults, clamp, max, empty.
- Multi-sort stable, tie-breaker, null last.
- Search trim dan case-insensitive.
- Invalid sort field.
- `AppError` construction dan serialization.
- `toAppError` untuk AppError, ZodError, Error, unknown.
- Env valid, invalid, default, conditional API URL.
- ID sequence per collection dan reset.
- Fixed clock.
- Schema valid/invalid untuk 4 domain.
- Permission enum menolak nilai tidak dikenal.

### 21.2. Integration Tests

```text
tests/integration/core/mock-database.test.ts
tests/integration/core/repositories.test.ts
tests/integration/core/services.test.ts
tests/integration/core/reset.test.ts
tests/integration/core/persistence.test.ts
tests/integration/core/container.test.ts
tests/integration/core/fixtures.test.ts
```

Cases:

- Snapshot immutable sebelum dan sesudah mutasi.
- Mutation rollback saat referential integrity gagal.
- Subscribe menerima notifikasi.
- Repository list/filter/sort/pagination.
- Repository create/update/delete.
- Service validation dan conflict.
- Email unik case-insensitive.
- Role unik case-insensitive.
- Role delete ditolak saat dipakai user.
- User delete ditolak saat masih direferensikan.
- Notification mark read idempotent.
- Notification mark all read.
- Audit log read-only.
- Reset mengembalikan fixture dan sequence.
- Persistence save/load.
- Persistence payload rusak diabaikan.
- Reset menghapus key.
- Container mock graph.
- Container api menolak dengan `CONFIG_ERROR`.
- Fixture counts, unique IDs, relations, schema.
- Deterministic repeated queries.

### 21.3. Quality Gate

```bash
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
```

Tidak ada RTL, Playwright, atau browser QA baru di Phase 4.

---

## 22. Implementation Order

1. Tambah `zod` dan `server-only`.
2. Tambah `NEXT_PUBLIC_MOCK_PERSISTENCE="memory"` ke `.env.example`.
3. Shared types: data, errors, clock.
4. Query helpers.
5. Env schema dan config split.
6. Permission catalog dan domain types.
7. Domain Zod schemas.
8. Mock database types, store, ID, referential integrity.
9. Fixtures 4 domain.
10. Persistence adapter dan snapshot schema.
11. Mock repositories.
12. Services dan business rules.
13. Container dan provider.
14. Integrasikan provider di dashboard layout.
15. Reset API.
16. Unit dan integration tests.
17. Update dokumentasi.
18. Quality gate.

---

## 23. Verification & Acceptance

### 23.1. Acceptance Mapping

| Phase 4 Task             | Bukti                                                      |
| ------------------------ | ---------------------------------------------------------- |
| Domain types shared      | `lib/types/data.ts`, `features/*/types`                    |
| Pagination dan sort      | `lib/utils/query.ts` + tests                               |
| `AppError`               | `lib/types/errors.ts` + tests                              |
| Repository contracts     | `features/*/repositories/*.repository.ts`                  |
| Service layer            | `features/*/services/*.service.ts`                         |
| Mock store deterministic | `MockDatabase` + fixture + tests                           |
| Dataset per domain       | `infrastructure/mock/datasets`                             |
| Fixture                  | `infrastructure/mock/fixtures`                             |
| Reset                    | `resetMockData` + tests                                    |
| Persistence opsional     | `NoopPersistenceAdapter`, `LocalStoragePersistenceAdapter` |
| Composition root         | `composition/container.ts`                                 |
| Env config               | `lib/config/env.*`                                         |
| Zod                      | Schemas 4 domain + env + persistence                       |
| Error mapping            | `toAppError` + service tests                               |
| Integration test pattern | `tests/integration/core`                                   |

### 23.2. Acceptance Checklist

- [x] UI tidak mengakses dataset langsung.
- [x] Repository contract jelas.
- [x] Mock repository mengimplementasikan contract.
- [x] Service menangani business rules.
- [x] Reset mengembalikan fixture dan sequence.
- [x] Data deterministic.
- [x] Error konsisten.
- [x] Persistence memory default.
- [x] localStorage adapter opt-in.
- [x] Referential integrity terjaga.
- [x] 4 domain punya fixture dan schema.
- [x] Provider terpasang di dashboard layout.
- [x] Tidak ada API adapter.
- [x] Tidak ada UI baru.
- [x] Quality gate lulus.

---

## 24. Documentation Updates

| Dokumen                  | Perubahan                                                             |
| ------------------------ | --------------------------------------------------------------------- |
| `ARCHITECTURE.md`        | Shared contracts, provider, mock store, env split, permission catalog |
| `DEVELOPMENT.md`         | Mock data workflow, persistence, env, test pattern                    |
| `IMPLEMENTATION_PLAN.md` | Phase 4 status, spec link, snapshot, gaps, change log                 |
| `README.md`              | Phase 4 status, dependency, limitations                               |
| `COMPONENTS.md`          | Tidak ada perubahan UI; tambah catatan data layer jika diperlukan     |

---

## 25. Risks & Trade-offs

| Risiko                            | Dampak                                 | Mitigasi                                                        |
| --------------------------------- | -------------------------------------- | --------------------------------------------------------------- |
| Client-side store                 | Tidak ada boundary server nyata        | Contract repository siap untuk API; provider memisahkan akses   |
| localStorage schema drift         | Payload lama tidak valid               | Versioned key, Zod validation, fallback fixture, reset          |
| Referential integrity saat delete | Operasi delete sering konflik          | Service mengembalikan `CONFLICT`, UI Phase 7 menampilkan alasan |
| Fixture 50/60 records             | File fixture besar                     | Handcrafted deterministik, helper offset tanggal                |
| Hydration persistence             | Data client berbeda dari server        | Provider expose `isHydrated`; tidak ada UI data Phase 4         |
| Strict env production             | Build bisa gagal jika config salah     | Default aman untuk konfigurasi demo; nilai invalid selalu gagal |
| Tidak ada API adapter             | Belum ada jalur backend                | Non-goal Phase 4; container menolak `DATA_SOURCE=api`           |
| `server-only` di test             | Import env server bisa gagal di Vitest | Test memakai `env.schema.ts`                                    |
| Permission catalog diperluas      | Phase 5 harus mengikuti katalog        | Katalog typed dan fixture role menjadi sumber kebenaran         |
| Role/user delete conflict         | Demo data sulit dihapus                | Gunakan status inactive; delete hanya untuk record tanpa relasi |

---

## 26. Phase 5 Integration Note

Phase 5 menambahkan `Role.key`, permission `settings.read` (total 23), dan `RoleKey` typed. Perubahan ini memperbarui role types, schema, fixture, dan service uniqueness.

Snapshot mock versi 1 yang tersimpan sebelum Phase 5 tidak memiliki `Role.key`. Saat dimuat, `storedMockSnapshotSchema` menolaknya, `LocalStoragePersistenceAdapter` menghapus snapshot lama, dan aplikasi kembali ke fixture. Ini disengaja: data mock lama tidak dimigrasikan, tidak ada crash, dan tidak ada data produksi yang terpengaruh.

---

**Status spec:** Implemented - Verified. Implementasi mengikuti kontrak ini. Verifikasi: format, lint, typecheck, 99 unit/integration test, production build, smoke test shell production, provider terpasang tanpa console error, dan memory persistence default tidak menulis localStorage. Phase 5 integration note ditambahkan setelah mock auth selesai.
