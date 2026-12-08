# Product Requirements Document (PRD)

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Product Requirements Document                                                                                                                                                            |
| Produk              | Universal Admin Dashboard                                                                                                                                                                |
| Versi dokumen       | 1.0.0                                                                                                                                                                                    |
| Versi produk        | 0.0.1                                                                                                                                                                                    |
| Status              | Target Specification                                                                                                                                                                     |
| Bahasa              | Indonesia                                                                                                                                                                                |
| Bahasa kode         | Inggris                                                                                                                                                                                  |
| Terakhir diperbarui | 2026-12-08                                                                                                                                                                               |
| Dokumen terkait     | [DESIGN.md](./DESIGN.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [DEVELOPMENT.md](./DEVELOPMENT.md), [COMPONENTS.md](./COMPONENTS.md), [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) |

Dokumen ini adalah sumber kebenaran untuk kebutuhan produk: tujuan, user, scope, fitur, UX, dan acceptance.

Keputusan teknis ada di [ARCHITECTURE.md](./ARCHITECTURE.md). Nilai visual ada di [DESIGN.md](./DESIGN.md). Status implementasi ada di [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).

## Daftar Isi

1. Product Overview
2. Product Goals
3. Target Users
4. Design Direction
5. Technology Stack
6. Architecture Requirements
7. Application Modules
8. Dashboard Presets
9. User Experience Requirements
10. Advanced Data Table Requirements
11. Responsive Design Requirements
12. Accessibility Requirements
13. Performance Requirements
14. Application Configuration
15. Route Structure
16. Documentation Requirements
17. Project Scope
18. Development Phases
19. Acceptance Criteria
20. Final Product Definition

---

## 0. Dokumen dan Otoritas

| Dokumen                                            | Otoritas                                                                                                                                 | Tidak memuat ulang                                            |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [PRD.md](./PRD.md)                                 | Product goals, user, scope, module requirements, presets, UX, acceptance                                                                 | Struktur folder, token visual, versi dependency, detail phase |
| [DESIGN.md](./DESIGN.md)                           | Visual language, token, tipografi, spacing, radius, layout, chart, motion, responsive, a11y, theme UX                                    | Struktur kode, versi dependency, status phase                 |
| [ARCHITECTURE.md](./ARCHITECTURE.md)               | Stack + status, struktur folder, layer, route map, data, state, auth, registry, tipe kanonik, security, testing, env                     | Deskripsi fitur produk, nilai visual, task phase              |
| [DEVELOPMENT.md](./DEVELOPMENT.md)                 | Setup, command, workflow, mock data, table, form, state, routing, standar komponen, git, testing, quality gate, deployment, aturan agent | Scope produk, token visual, keputusan arsitektur              |
| [COMPONENTS.md](./COMPONENTS.md)                   | Katalog komponen, tanggung jawab, props, varian, state, a11y, status                                                                     | Definisi token visual, layer arsitektur                       |
| [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) | Phase, task, dependency, prioritas, status, acceptance                                                                                   | Requirement produk, spesifikasi visual, kontrak arsitektur    |
| [README.md](../README.md)                          | Overview, quick start, ringkasan stack, struktur, link dokumen                                                                           | Spesifikasi mendalam                                          |

Aturan:

- Satu topik, satu dokumen otoritatif.
- Dokumen lain memakai ringkasan dan link.
- Jika terjadi konflik, dokumen otoritatif menang.
- Perbarui dokumen otoritatif, bukan salinannya.

---

## 1. Product Overview

### 1.1. Latar Belakang

Aplikasi web modern sering membutuhkan sistem administrasi dengan fitur umum: dashboard analytics, user management, role management, data management, notification center, settings, dan reporting.

Membangun fitur tersebut berulang untuk setiap project meningkatkan waktu development, biaya pemeliharaan, dan inkonsistensi UI/UX.

Universal Admin Dashboard adalah reusable admin dashboard template yang menyediakan fondasi UI, design system, komponen, halaman, dan modul administrasi yang dapat digunakan kembali.

Template dirancang untuk aplikasi personal, SaaS, enterprise, dan produk komersial.

### 1.2. Product Vision

Menjadi reusable admin dashboard foundation yang modern, profesional, modular, fleksibel, dan dapat diintegrasikan dengan berbagai backend tanpa ketergantungan pada teknologi backend tertentu.

### 1.3. Product Mission

1. Menyediakan UI dashboard profesional yang siap digunakan.
2. Mengurangi waktu development admin dashboard.
3. Menyediakan design system konsisten.
4. Menyediakan komponen interaktif reusable.
5. Mendukung berbagai kebutuhan aplikasi melalui modular architecture.
6. Mempermudah integrasi backend.
7. Menyediakan UX optimal di seluruh ukuran layar.

---

## 2. Product Goals

### 2.1. Primary Goals

- Reusable admin dashboard untuk berbagai project.
- Full-featured UI administration system.
- Modern enterprise professional design.
- Modular architecture.
- Backend-ready architecture.
- Responsive di semua komponen.
- Accessibility target WCAG 2.2 AA.
- Dokumentasi lengkap untuk developer dan AI coding agent.

### 2.2. Secondary Goals

- Dashboard baru dengan konfigurasi minimal.
- Aktivasi/deaktivasi modul.
- Beberapa dashboard preset.
- Theme customization.
- Pengembangan komponen baru yang mudah.
- Template dapat dikembangkan menjadi produk komersial.

### 2.3. Success Criteria

| Metric         | Target                                 |
| -------------- | -------------------------------------- |
| TypeScript     | Strict mode, tanpa `any`               |
| Responsive     | Mobile, tablet, desktop, wide desktop  |
| Theme          | Light, Dark, System, custom appearance |
| Accessibility  | WCAG 2.2 AA                            |
| UI consistency | Centralized design token               |
| Architecture   | Modular, backend agnostic              |
| Components     | Reusable dan typed                     |
| Documentation  | 6 dokumen + README                     |
| Data table     | Advanced interaction                   |
| Mock data      | Tersedia untuk seluruh modul utama     |

---

## 3. Target Users

### 3.1. Primary Users

**Frontend Developers**

Membutuhkan fondasi admin dashboard untuk mempercepat development.

**Fullstack Developers**

Membutuhkan UI dashboard yang dapat diintegrasikan dengan backend yang sudah ada.

**SaaS Founders**

Membutuhkan sistem administrasi profesional.

**Enterprise Application Developers**

Membangun aplikasi internal perusahaan dan membutuhkan sistem administrasi fleksibel.

### 3.2. Secondary Users

- UI/UX Designer.
- Product Developer.
- Startup Founder.
- Software Development Team.

---

## 4. Design Direction

### 4.1. Design Philosophy

**Enterprise Professional with Modern SaaS Experience.**

Karakteristik:

- Professional.
- Modern.
- Clean.
- Sophisticated.
- Consistent.
- Functional.
- Data-oriented.

Hindari dekorasi berlebihan, gradient berlebihan, shadow terlalu kuat, dan warna tanpa tujuan fungsional.

Detail visual ada di [DESIGN.md](./DESIGN.md).

### 4.2. Visual Principles

1. Clear visual hierarchy.
2. Consistent spacing.
3. Predictable navigation.
4. Functional color usage.
5. Readable typography.
6. Subtle interaction.
7. Consistent component behavior.
8. Responsive adaptation.

### 4.3. Theme System

Template wajib mendukung:

- Light mode.
- Dark mode.
- System preference.
- Custom accent color.
- Predefined color presets.
- Theme persistence.
- Consistent chart colors.
- Consistent semantic colors.

Tidak ada mode `custom` keempat. Custom berarti accent, preset, radius, density, sidebar, typography, surface, dan chart palette.

### 4.4. Layout System

Template menyediakan:

1. Dashboard layout.
2. Auth layout.
3. Settings layout.
4. Collapsible sidebar.
5. Icon-only sidebar.
6. Floating sidebar.
7. Full-width content.
8. Contained content.

Split-panel layout adalah optional future. Layout template, sidebar variant, dan content width adalah tiga konsep terpisah. Detail ada di [DESIGN.md](./DESIGN.md) §5.5.

---

## 5. Technology Stack

Stack kanonik, versi, dan status dependency ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §3.

Ringkasan produk:

| Category        | Technology                                                              |
| --------------- | ----------------------------------------------------------------------- |
| Framework       | Next.js 16 App Router                                                   |
| Language        | TypeScript strict                                                       |
| Styling         | Tailwind CSS 4, CSS-first                                               |
| UI foundation   | shadcn/ui 4 di atas Base UI                                             |
| Icon            | Lucide React                                                            |
| Theme           | next-themes                                                             |
| Package manager | Bun                                                                     |
| Future data     | Zustand, Zod, React Hook Form, TanStack Table, Recharts, Sonner, Motion |
| Testing         | Vitest, React Testing Library, Playwright                               |

### 5.1. Technology Guidelines

- Gunakan Next.js App Router.
- Utamakan Server Components.
- Client Components hanya jika perlu.
- TypeScript strict.
- Hindari `any`.
- Interface dan type jelas.
- Reusable hooks.
- Hindari business logic di UI component.
- Hindari dependency tambahan tanpa kebutuhan.
- Baca dokumentasi Next.js versi terpasang sebelum menulis kode.

---

## 6. Architecture Requirements

Prinsip:

- Modular architecture.
- Separation of concerns.
- Component reusability.
- Backend agnostic.
- Type safety.
- Maintainability.
- Scalability.

Layer:

- Presentation.
- Application.
- Domain.
- Infrastructure.
- Configuration.

Aturan lengkap ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §2 dan §4.

Backend agnostic berarti template tidak bergantung pada Laravel, NestJS, Express, Django, database, ORM, atau protokol API tertentu.

Mock data adalah implementasi awal. Repository interface memungkinkan mock diganti API tanpa mengubah UI.

---

## 7. Application Modules

### 7.1. Dashboard

Fitur:

- Overview statistics.
- Analytics cards.
- Revenue overview.
- User activity.
- Recent transactions.
- Recent activities.
- Chart visualization.
- Date range filtering.
- Dashboard customization sesuai preset aktif.

Preset aktif dipilih melalui konfigurasi. Tidak ada route per preset.

### 7.2. Authentication

Halaman v1:

- Login.
- Register.
- Forgot Password.
- Reset Password.
- Email Verification.
- Two-Factor Authentication.
- Session Expired.
- Unauthorized.
- Access Denied.

Catatan:

- Authentication adalah UI dan simulasi interaksi.
- Tidak ada backend authentication wajib.
- `unauthorized` untuk belum login/sesi tidak valid.
- `access-denied` untuk pengguna login tanpa permission.
- Route guard client-side hanya simulasi.

### 7.3. Users

- User listing.
- User detail.
- Create user.
- Edit user.
- Delete user.
- Activate/deactivate.
- User status.
- User profile.
- Search.
- Advanced filtering.
- Bulk actions.

### 7.4. Roles & Permissions

- Role listing.
- Create role.
- Edit role.
- Delete role.
- Permission listing.
- Permission assignment.
- Role-permission matrix.
- User-role assignment.
- Permission grouping.

Permission fleksibel dan tidak mengasumsikan struktur authorization backend tertentu.

Tidak ada modul `permissions` terpisah. Permission adalah bagian dari modul roles.

### 7.5. Profile

- Personal information.
- Profile picture.
- Account information.
- Change password UI.
- Active sessions.
- Connected accounts UI.
- Account preferences.

Route: `/settings/profile`.

### 7.6. Settings

#### General

- Application name.
- Application logo.
- Description.
- Localization.
- Timezone.
- Date format.

#### Appearance

- Light/Dark/System.
- Accent color.
- Theme preset.
- Sidebar preference.
- Layout preference.
- Density.
- Radius.
- Typography.
- Surface.
- Chart palette.

#### Security

- Password settings.
- Two-factor authentication UI.
- Active sessions.
- Login history.

#### Notifications

- Email notification preference.
- In-app notification preference.
- Notification categories.

### 7.7. Notifications

- Notification listing.
- Unread indicator.
- Mark as read.
- Mark all as read.
- Delete notification.
- Notification categories.
- Notification preferences.
- Notification dropdown.
- Route `/notifications`.

### 7.8. Analytics & Reports

- Analytics overview.
- Interactive charts.
- Date range selection.
- Comparison periods.
- Data filtering.
- Report listing.
- Report detail.
- Export UI.
- CSV export.
- PDF export interface.

Route analytics: `/analytics`.
Route reports: `/reports`, `/reports/[id]`.

### 7.9. Advanced Data Management

Advanced data management adalah capability lintas modul, bukan modul/route terpisah.

- Advanced data table.
- CRUD interface.
- Bulk actions.
- Filtering.
- Search.
- Sorting.
- Pagination.
- Import UI.
- Export.
- Empty, loading, dan error state.

Capability ini dipakai di users, roles, reports, files, audit logs, support, dan billing.

### 7.10. Files

- File listing.
- Grid view.
- List view.
- Folder navigation.
- File upload UI.
- File preview.
- File details.
- File search.
- File deletion.
- File categorization.

File storage dan upload backend belum termasuk implementasi awal.

### 7.11. Billing & Subscription

- Subscription overview.
- Current plan.
- Available plans.
- Billing history.
- Invoice listing.
- Payment method UI.
- Usage statistics.
- Upgrade/downgrade plan UI.
- Subscription status.

Route `/billing` memakai tab:

- Overview.
- Plans.
- Invoices.
- Payment methods.

Tidak ada route `/subscriptions`. Seluruh pembayaran dan subscription memakai mock data.

### 7.12. Audit Logs

- Activity listing.
- User activity.
- Action type.
- Timestamp.
- IP address mock.
- Entity changes.
- Search.
- Filtering.
- Detail activity.

### 7.13. Support Center

- Help center.
- FAQ.
- Support tickets.
- Ticket listing.
- Ticket detail.
- Ticket status.
- Feedback form.

---

## 8. Dashboard Presets

Template menyediakan variasi dashboard berdasarkan domain bisnis.

### 8.1. General Business

- Business overview.
- Statistics.
- Activity.
- Reports.
- General analytics.

### 8.2. SaaS

- MRR.
- ARR.
- Active subscriptions.
- Churn rate.
- Customer growth.
- Subscription analytics.

### 8.3. E-commerce

- Total sales.
- Orders.
- Revenue.
- Products.
- Customer statistics.
- Sales analytics.

### 8.4. Finance

- Total balance.
- Income.
- Expenses.
- Profit and loss.
- Cash flow.
- Financial analytics.

### 8.5. Project Management

- Total projects.
- Active projects.
- Tasks.
- Project progress.
- Team activity.
- Upcoming deadlines.

### 8.6. CRM

- Total leads.
- Customers.
- Conversion rate.
- Sales pipeline.
- Follow-up activities.
- Customer acquisition.

Setiap preset memiliki mock data dan widget configuration sendiri.

Satu preset aktif dipilih melalui `AppConfig.dashboardPreset`. Tidak ada route per preset. Settings hanya preview.

---

## 9. User Experience Requirements

### 9.1. Global Command Palette

Shortcut: `Ctrl + K` / `Cmd + K`.

Fitur:

- Navigation search.
- Page navigation.
- Available actions.
- Search commands.
- Keyboard navigation.
- Loading dan empty state.

### 9.2. Global Search

Mendukung:

- Navigation item.
- User.
- Module.
- Available record.
- Action.

Pencarian data memakai mock provider pada implementasi awal.

### 9.3. Navigation

- Sidebar navigation.
- Collapsible group.
- Active navigation state.
- Breadcrumb.
- Mobile navigation drawer.
- Navigation search.
- Configurable navigation item.

### 9.4. Multi-tab Navigation

Opsional, dapat dinonaktifkan melalui preference.

- Open page in tab.
- Switch tab.
- Close tab.
- Close other tabs.
- Close all tabs.
- Active tab indicator.

Multi-tab bukan requirement inti. Implementasi di Phase 10 jika kapasitas memungkinkan.

### 9.5. Keyboard Shortcuts

| Shortcut       | Action                                  |
| -------------- | --------------------------------------- |
| `Ctrl/Cmd + K` | Command Palette                         |
| `Ctrl/Cmd + B` | Toggle Sidebar                          |
| `Ctrl/Cmd + /` | Show Shortcuts                          |
| `Esc`          | Close Dialog                            |
| `?`            | Keyboard Help                           |
| `D`            | Toggle theme saat tidak mengetik (demo) |

Shortcut tidak boleh mengganggu input text atau perilaku browser penting.

`D` adalah shortcut demo dari `ThemeProvider` saat ini. Diabaikan saat fokus di input, textarea, select, atau contenteditable. Shortcut ini bukan shortcut produk utama.

### 9.6. Feedback System

- Toast.
- Confirmation dialog.
- Loading indicator.
- Skeleton.
- Empty state.
- Error state.
- Success state.
- Disabled state.
- Form validation message.

---

## 10. Advanced Data Table Requirements

Advanced Data Table adalah komponen utama template.

### 10.1. Core Features

- Sorting.
- Multi-column sorting.
- Pagination.
- Search.
- Column filter.
- Multi-filter.
- Row selection.
- Bulk action.
- Column visibility.
- Column resizing.
- Column reordering.
- Row action.
- Custom cell rendering.
- CSV export.
- Responsive behavior.

### 10.2. Data Modes

**Client-side**

Seluruh dataset tersedia di client dan diproses TanStack Table.

**Server-side**

Pagination, filtering, dan sorting dikelola data provider.

Mode server-side memakai asynchronous repository interface dan mock implementation untuk demonstrasi.

### 10.3. Table States

- Initial.
- Loading.
- Empty.
- Error.
- Populated.
- Filtered.
- Selected.
- Disabled.

### 10.4. Usability

- Filter dapat dihapus individual.
- Reset filter.
- Jumlah data.
- Jumlah selected row.
- Bulk action toolbar.
- Tidak ada overflow tidak terkendali di mobile.

---

## 11. Responsive Design Requirements

### 11.1. Breakpoints

Breakpoint kanonik adalah default Tailwind CSS 4. Detail ada di [DESIGN.md](./DESIGN.md) §12.1.

| Breakpoint | Minimum width |
| ---------- | ------------: |
| `sm`       |         640px |
| `md`       |         768px |
| `lg`       |        1024px |
| `xl`       |        1280px |
| `2xl`      |        1536px |

### 11.2. QA Viewports

Matriks device adalah target QA, bukan breakpoint tambahan.

| Device        | Width  |
| ------------- | ------ |
| Small mobile  | 320px  |
| Mobile        | 375px  |
| Tablet        | 768px  |
| Desktop       | 1024px |
| Desktop large | 1280px |
| Wide desktop  | 1440px |
| Ultra wide    | 1920px |

### 11.3. Responsive Behavior

**Mobile**

- Sidebar menjadi navigation drawer.
- Table memakai adaptive layout atau horizontal scroll terkontrol.
- Form single-column.
- Dialog menyesuaikan viewport.
- Action menu mudah diakses.
- Touch target memenuhi accessibility.

**Tablet**

- Sidebar collapse.
- Grid menyesuaikan kolom.
- Data table mempertahankan fungsi utama.
- Form multi-column jika ruang cukup.

**Desktop**

- Sidebar dan content optimal.
- Dashboard multi-column.
- Advanced table mendapat ruang cukup.

**Wide Desktop**

- Content width dikontrol.
- Dashboard proporsional.
- Chart dan table tetap readable.

---

## 12. Accessibility Requirements

Target: WCAG 2.2 AA.

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicator.
- Accessible form label.
- Accessible dialog.
- Screen reader support.
- Heading hierarchy.
- Sufficient color contrast.
- Accessible error message.
- Accessible table navigation.
- Reduced motion support.
- Touch target.
- Tidak mengandalkan warna saja.

Detail ada di [DESIGN.md](./DESIGN.md) §13.

---

## 13. Performance Requirements

- Server Components.
- Client Components minimal.
- Dynamic import untuk fitur berat jika relevan.
- Optimized image.
- Efficient state.
- Hindari re-render tidak perlu.
- Pagination untuk dataset besar.
- Loading state untuk async interaction.
- Hindari dependency tidak perlu.

Lighthouse target:

- Performance: 90+.
- Accessibility: 95+.
- Best Practices: 95+.

Target adalah sasaran pengujian, bukan jaminan semua environment.

---

## 14. Application Configuration

Tipe kanonik `AppConfig`, `ModuleConfig`, `NavigationItem`, `DashboardPreset`, `WidgetDefinition`, dan `ThemeConfig` ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §11 dan §12.

### 14.1. Module Configuration

Setiap modul dapat diaktifkan/dinonaktifkan melalui `ModuleConfig[]` di [ARCHITECTURE.md](./ARCHITECTURE.md) §11.3.

Jangan membuat flag map terpisah seperti `{ users: true }`; itu menduplikasi registry dan berpotensi berbeda dengan route/label/permission.

Navigasi dan akses halaman mengikuti konfigurasi modul.

Feature visibility bukan pengganti authorization backend.

### 14.2. Dashboard Configuration

Developer memilih satu preset aktif melalui `AppConfig.dashboardPreset` tanpa mengubah core dashboard layout.

### 14.3. Appearance Configuration

Appearance memiliki default value dan dapat diubah melalui Settings.

- Mode: light/dark/system.
- Accent color.
- Theme preset.
- Radius.
- Density.
- Sidebar.
- Typography.
- Surface.
- Chart palette.

---

## 15. Route Structure

Route map kanonik ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §6.

Ringkasan:

- Auth: 9 halaman.
- Dashboard: `/dashboard`.
- Modul top-level: `/analytics`, `/users`, `/roles`, `/reports`, `/files`, `/billing`, `/audit-logs`, `/support`, `/notifications`.
- Settings: `/settings/{general,appearance,security,notifications,profile}`.
- `/` redirect ke `/dashboard`.
- `/settings` redirect ke `/settings/general`.

Tidak ada duplikasi route tree di PRD. Perubahan route dilakukan di ARCHITECTURE.

---

## 16. Documentation Requirements

Dokumentasi wajib:

| Dokumen                  | Isi                                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `PRD.md`                 | Product vision, requirement, scope, acceptance                                                                                             |
| `DESIGN.md`              | Design philosophy, token, typography, spacing, radius, shadow, theme, responsive, component visual, accessibility                          |
| `ARCHITECTURE.md`        | Architecture overview, folder, layer, data flow, repository, state, config, backend strategy, route map, security, testing                 |
| `DEVELOPMENT.md`         | Setup, command, workflow, mock data, table, form, state, routing, component standard, git, testing, quality gate, deployment, AI guideline |
| `COMPONENTS.md`          | Catalog, responsibility, props, variants, states, usage, accessibility, status                                                             |
| `IMPLEMENTATION_PLAN.md` | Phase, task, dependency, priority, status, acceptance                                                                                      |
| `README.md`              | Overview, feature, stack, installation, command, configuration, structure, documentation link                                              |

Aturan:

- Dokumen harus saling merujuk, bukan menyalin.
- Konflik diselesaikan di dokumen otoritatif.
- Dokumentasi diperbarui saat kontrak berubah.
- Jangan mengklaim fitur/test yang belum ada.

---

## 17. Project Scope

### 17.1. In Scope

- Complete dashboard UI.
- Design system.
- Reusable UI component.
- Authentication UI.
- User management UI.
- Roles & permissions UI.
- Settings.
- Profile.
- Analytics.
- Advanced data table.
- Notifications.
- File management UI.
- Billing UI.
- Audit logs UI.
- Support center UI.
- Dashboard presets.
- Mock data.
- Mock repositories.
- Backend adapter interfaces.
- Responsive design.
- Accessibility.
- Documentation.

### 17.2. Out of Scope

- Production authentication backend.
- Database implementation.
- Real payment processing.
- Real subscription management.
- Real file storage.
- Email delivery.
- Real-time notification infrastructure.
- Production authorization enforcement.
- Business-specific backend logic.
- Deployment infrastructure.

Template harus menyediakan struktur untuk integrasi fitur tersebut di masa depan.

---

## 18. Development Phases

Phase kanonik ada di [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).

PRD tidak memuat daftar phase terpisah. Setiap perubahan urutan/prioritas dilakukan di IMPLEMENTATION_PLAN.

---

## 19. Acceptance Criteria

Project memenuhi requirement jika:

### 19.1. Design

- [ ] Enterprise professional design.
- [ ] Light dan dark mode konsisten.
- [ ] Theme customization berfungsi.
- [ ] Layout dapat dikonfigurasi.
- [ ] Design token terpusat.

### 19.2. Components

- [ ] Komponen reusable tersedia.
- [ ] Komponen punya variant dan state.
- [ ] Form validation berfungsi.
- [ ] Dialog dan dropdown dapat digunakan dengan keyboard.
- [ ] Loading, empty, dan error state tersedia.

### 19.3. Dashboard

- [ ] Seluruh preset tersedia.
- [ ] Widget memakai mock data.
- [ ] Dashboard menampilkan analytics relevan.
- [ ] Date filtering berfungsi.

### 19.4. Data Management

- [ ] CRUD UI berfungsi dengan mock repository.
- [ ] Advanced table mendukung fitur yang ditentukan.
- [ ] Client-side dan server-side mode tersedia.
- [ ] Bulk action berfungsi.
- [ ] CSV export berfungsi.

### 19.5. UX

- [ ] Command palette berfungsi.
- [ ] Global search berfungsi.
- [ ] Keyboard shortcut tersedia.
- [ ] Responsive navigation berfungsi.
- [ ] Feedback interaksi konsisten.

### 19.6. Architecture

- [ ] Backend agnostic.
- [ ] Mock data terpisah dari UI.
- [ ] Repository interface tersedia.
- [ ] Modul dapat dikonfigurasi.
- [ ] TypeScript strict.
- [ ] Tidak ada penggunaan `any`.

### 19.7. Quality

- [ ] Responsive di semua breakpoint.
- [ ] Accessibility diuji.
- [ ] Tidak ada critical console error.
- [ ] Tidak ada broken navigation.
- [ ] Tidak ada halaman utama yang hanya placeholder.
- [ ] Dokumentasi tersedia.

Status pencapaian setiap kriteria ada di [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md).

---

## 20. Final Product Definition

Universal Admin Dashboard adalah reusable, modular, backend-agnostic administration UI foundation berbasis Next.js.

Produk menyediakan pengalaman dashboard enterprise professional dengan modul administrasi, dashboard preset, design system, advanced interaction, dan dokumentasi lengkap.

Prinsip:

**Build Once, Reuse Everywhere.**

Prioritas:

1. Reusability.
2. Maintainability.
3. Consistency.
4. Flexibility.
5. Accessibility.
6. Performance.
7. Developer experience.

Template bukan hanya kumpulan halaman dashboard, tetapi fondasi UI yang dapat dikembangkan untuk berbagai kebutuhan aplikasi tanpa membangun ulang sistem administrasi.
