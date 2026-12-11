# DESIGN.md

**Universal Admin Dashboard — Design System & UI Guidelines**

| Metadata            | Detail                                                                                     |
| ------------------- | ------------------------------------------------------------------------------------------ |
| Dokumen             | Design System & UI Guidelines                                                              |
| Produk              | Universal Admin Dashboard                                                                  |
| Versi dokumen       | 1.0.0                                                                                      |
| Versi produk        | 0.0.1                                                                                      |
| Status              | Target Specification                                                                       |
| Bahasa              | Indonesia                                                                                  |
| Terakhir diperbarui | 2026-12-11                                                                                 |
| Dokumen terkait     | [PRD.md](./PRD.md), [ARCHITECTURE.md](./ARCHITECTURE.md), [COMPONENTS.md](./COMPONENTS.md) |

Dokumen ini adalah sumber kebenaran untuk nilai visual, token, tipografi, spacing, radius, layout, chart, motion, responsive, accessibility, dan UX theme.

Struktur kode dan tipe konfigurasi ada di [ARCHITECTURE.md](./ARCHITECTURE.md). Katalog komponen ada di [COMPONENTS.md](./COMPONENTS.md).

## Daftar Isi

1. Design Overview
2. Visual Design Language
3. Design Token Architecture
4. Typography System
5. Spacing & Sizing System
6. Border Radius, Border & Shadow
7. Application Layout
8. Dashboard Grid & Widgets
9. Data Visualization
10. Component Design Guidelines
11. Interaction & Motion
12. Responsive Design
13. Accessibility — WCAG 2.2 AA
14. Theme Engine & Customization
15. Loading, Empty, Error & Feedback States
16. Component & Styling Implementation Rules
17. Design Do & Don't
18. Design Quality Checklist
19. Design Acceptance Criteria
20. Final Design Direction

---

## 1. Design Overview

### 1.1. Tujuan

Dokumen ini menjadi pedoman implementasi UI bagi frontend developer, UI/UX designer, AI coding agent, kontributor, dan developer yang memakai template ini.

Semua implementasi UI mengikuti aturan di sini, kecuali ada kebutuhan khusus yang terdokumentasi.

### 1.2. Design Direction

**Compact Enterprise Design System with Complete Customization.**

| Aspek               | Keputusan                                  |
| ------------------- | ------------------------------------------ |
| Design personality  | Enterprise professional                    |
| Experience          | Modern SaaS                                |
| Brand accent        | Customizable                               |
| Typography          | Geist Sans / Geist Mono, skala Tailwind v4 |
| Default density     | Compact                                    |
| Border radius       | 10px base, subtle                          |
| Sidebar             | Collapsible                                |
| Header              | Advanced                                   |
| Cards & widgets     | Mixed                                      |
| Charts              | Adaptive                                   |
| Theme customization | Complete                                   |
| Theme modes         | Light, Dark, System                        |
| Accessibility       | WCAG 2.2 AA                                |

**Dial:** ENERGY 1 / RHYTHM 2 / MOTION 1. Calm, dense, functional; no decorative motion.

### 1.3. Prinsip

**A. Consistency**

Seluruh halaman memakai token, komponen, spacing, typography, dan interaction pattern yang sama.

**B. Information Efficiency**

Prioritaskan:

- Informasi penting mudah ditemukan.
- Ruang kerja efisien.
- Tabel dan data mudah dipindai.
- Navigasi tidak mengganggu area kerja.
- Hierarchy jelas.

**C. Customizability**

Pengguna dapat mengubah tampilan melalui centralized theme engine, bukan mengubah style tiap halaman.

**D. Accessibility**

Setiap komponen dapat digunakan dengan keyboard, screen reader, dan berbagai ukuran layar.

**E. Scalability**

Design system dapat dipakai untuk SaaS, CRM, ERP, e-commerce, finance, dan project management.

---

## 2. Visual Design Language

### 2.1. Karakteristik

- Clean and structured.
- Professional.
- Minimal decorative element.
- Information-dense.
- Subtle border.
- Controlled shadow.
- Clear hierarchy.
- Consistent spacing.
- Functional animation.

### 2.2. Referensi

| Referensi        | Prinsip yang diadopsi                        |
| ---------------- | -------------------------------------------- |
| Linear           | Compact layout, hierarchy, keyboard-first    |
| Vercel           | Minimal interface, typography, clean surface |
| shadcn/ui        | Composable component, semantic token         |
| Stripe Dashboard | Data presentation, analytics, finance        |
| GitHub           | Dense information architecture, navigation   |

Referensi hanya inspirasi pola. Jangan menyalin branding, logo, atau identitas visual produk referensi.

### 2.3. Hindari

- Gradient berlebihan.
- Shadow terlalu kuat.
- Border radius terlalu besar.
- Terlalu banyak accent color.
- Animasi dekoratif tanpa tujuan.
- Card untuk setiap elemen tanpa kebutuhan.
- Typography terlalu besar untuk konteks administrasi.
- Warna status tanpa makna.
- Layout yang mengorbankan keterbacaan demi kepadatan.

---

## 3. Design Token Architecture

### 3.1. Prinsip

Semua nilai visual dikelola melalui centralized design token.

Hindari hardcoded color, spacing, radius, shadow, dan typography di komponen.

Tiga lapisan token:

1. **Primitive:** nilai dasar seperti color, size, spacing.
2. **Semantic:** fungsi UI seperti background, foreground, border, destructive.
3. **Component:** nilai khusus komponen jika diperlukan.

```text
Primitive
  color.blue.500
  color.gray.100
  spacing.4
  radius.md

Semantic
  background
  foreground
  primary
  muted
  border
  destructive

Component
  sidebar-background
  table-row-hover
  chart-series-1
```

### 3.2. CSS Variable Convention

Gunakan konvensi shadcn/ui.

```css
:root {
  --background: ...;
  --foreground: ...;

  --card: ...;
  --card-foreground: ...;

  --popover: ...;
  --popover-foreground: ...;

  --primary: ...;
  --primary-foreground: ...;

  --secondary: ...;
  --secondary-foreground: ...;

  --muted: ...;
  --muted-foreground: ...;

  --accent: ...;
  --accent-foreground: ...;

  --destructive: ...;
  --destructive-foreground: ...;

  --border: ...;
  --input: ...;
  --ring: ...;

  --radius: 0.625rem;

  --sidebar: ...;
  --sidebar-foreground: ...;
  --sidebar-primary: ...;
  --sidebar-primary-foreground: ...;
  --sidebar-accent: ...;
  --sidebar-accent-foreground: ...;
  --sidebar-border: ...;
  --sidebar-ring: ...;

  --chart-1: ...;
  --chart-2: ...;
  --chart-3: ...;
  --chart-4: ...;
  --chart-5: ...;
}
```

Nilai aktual ditentukan preset theme dan theme engine.

### 3.3. Color System

#### A. Neutral Palette

Neutral palette menjadi fondasi:

- Background.
- Surface.
- Border.
- Muted content.
- Primary text.
- Secondary text.
- Disabled element.

Default visual memakai neutral yang tidak dekoratif, tetapi tetap memenuhi contrast.

#### B. Semantic Colors

| Token       | Fungsi                                 |
| ----------- | -------------------------------------- |
| Primary     | Aksi utama dan elemen interaktif utama |
| Secondary   | Aksi sekunder                          |
| Muted       | Informasi pendukung                    |
| Accent      | Highlight dan interaksi alternatif     |
| Destructive | Penghapusan dan tindakan berisiko      |
| Success     | Status berhasil                        |
| Warning     | Status peringatan                      |
| Info        | Informasi dan notifikasi               |

Status tambahan memakai token sendiri:

```css
:root {
  --success: ...;
  --success-foreground: ...;

  --warning: ...;
  --warning-foreground: ...;

  --info: ...;
  --info-foreground: ...;
}
```

Status token `--success`, `--warning`, dan `--info` belum didefinisikan di `app/globals.css`. Token ini ditambahkan saat komponen status/badge/alert dibuat. Sebelum itu, gunakan teks, icon, atau border yang ada.

Jangan mengandalkan warna saja untuk menyampaikan status. Sertakan teks, icon, atau indikator lain.

#### C. Light Theme

- Background utama terang.
- Surface putih atau neutral.
- Border tipis.
- Foreground gelap.
- Muted foreground tetap mudah dibaca.
- Primary mengikuti accent aktif.

#### D. Dark Theme

- Background neutral gelap.
- Surface dibedakan melalui kecerahan.
- Border netral dengan kontras cukup.
- Foreground terang yang nyaman.
- Hindari hitam absolut untuk semua surface.
- Hindari accent menyilaukan.

Light dan dark harus memiliki semantic token setara.

### 3.4. Custom Accent Color

Sistem mendukung:

- Preset accent.
- Custom HEX.
- Preview sebelum apply.
- Light dan dark variant.
- Contrast validation.
- Reset ke default.

Alur:

1. Pengguna memilih warna dasar.
2. Theme engine menghasilkan variasi.
3. Warna semantic ditentukan berdasarkan mode.
4. Foreground dipilih untuk memenuhi contrast.
5. Jika contrast gagal, tampilkan peringatan dan fallback aman.

Jangan memakai satu HEX langsung untuk semua elemen. Accent harus dipetakan ke token semantic.

### 3.5. Surface Tokens

| Token      | Kegunaan                      |
| ---------- | ----------------------------- |
| Background | Area utama aplikasi           |
| Card       | Kontainer informasi           |
| Popover    | Dropdown dan popover          |
| Sidebar    | Navigasi samping              |
| Elevated   | Dialog atau elemen mengambang |
| Subtle     | Area pendukung atau grouping  |

Surface dapat disesuaikan melalui theme customization.

### 3.6. Status Token

| Token                              | Status    | Catatan                                  |
| ---------------------------------- | --------- | ---------------------------------------- |
| `--radius`                         | Installed | Nilai saat ini `0.625rem`                |
| `--chart-1` sampai `--chart-5`     | Installed | Saat ini neutral; palette preset planned |
| `--sidebar-*`                      | Installed | Lengkap                                  |
| `--success`, `--warning`, `--info` | Installed | Lengkap dengan foreground; dipakai Badge |
| `--input`, `--ring`                | Installed | Border control dan focus ring            |

---

## 4. Typography System

### 4.1. Font Family

Font utama: **Geist**.

- Geist Sans untuk antarmuka.
- Geist Mono untuk konten monospace.

Fallback:

```css
font-family: "Geist", ui-sans-serif, system-ui, sans-serif;
```

Untuk angka:

```css
font-variant-numeric: tabular-nums;
```

Font dimuat melalui `next/font/google` dengan variable `--font-sans` dan `--font-mono`.

### 4.2. Typography Scale

Gunakan skala default Tailwind CSS 4. Tidak ada skala font custom.

| Token       | Ukuran | Line height | Penggunaan            |
| ----------- | -----: | ----------: | --------------------- |
| `text-xs`   |   12px |        16px | Metadata, helper text |
| `text-sm`   |   14px |        20px | Secondary text, table |
| `text-base` |   16px |        24px | Default UI            |
| `text-lg`   |   18px |        28px | Section heading       |
| `text-xl`   |   20px |        28px | Card heading          |
| `text-2xl`  |   24px |        32px | Page heading          |
| `text-3xl`  |   30px |        36px | Dashboard headline    |
| `text-4xl`  |   36px |        40px | Special overview      |

Nilai diambil dari `node_modules/tailwindcss/theme.css`.

Compact density tidak mengecilkan font secara otomatis. Compact mengatur tinggi kontrol, padding, row table, dan jarak.

### 4.3. Font Weights

| Weight   | Nilai | Penggunaan           |
| -------- | ----: | -------------------- |
| Regular  |   400 | Body text            |
| Medium   |   500 | Label dan navigation |
| Semibold |   600 | Heading dan emphasis |
| Bold     |   700 | Highlight terbatas   |

Hindari bold berlebihan.

### 4.4. Typography Rules

- Hierarchy heading konsisten.
- Jangan memakai heading besar untuk setiap card.
- Hindari terlalu banyak variasi font size dalam satu area.
- Angka KPI dan laporan mudah dipindai.
- Gunakan `tabular-nums` untuk angka sejajar.
- Truncation hanya jika ada cara melihat konten lengkap.
- Teks tetap terbaca saat browser diperbesar.

---

## 5. Spacing & Sizing System

### 5.1. Spacing Scale

Gunakan kelipatan 4px.

| Token | Nilai |
| ----- | ----: |
| 0     |   0px |
| 1     |   4px |
| 2     |   8px |
| 3     |  12px |
| 4     |  16px |
| 5     |  20px |
| 6     |  24px |
| 8     |  32px |
| 10    |  40px |
| 12    |  48px |
| 16    |  64px |
| 20    |  80px |

### 5.2. Compact Density

Default density: **Compact**.

Aturan:

- Body default 16px.
- Table row efisien.
- Form control tidak terlalu tinggi.
- Card padding ringkas.
- Navigation item tidak besar.
- Jarak antar kelompok informasi tetap jelas.

Compact bukan berarti semua elemen sekecil mungkin. Keterbacaan, touch target, dan aksesibilitas tetap prioritas.

### 5.3. Density Variants

| Density     | Karakteristik                    |
| ----------- | -------------------------------- |
| Compact     | Informasi padat, efisien         |
| Balanced    | Keseimbangan ruang dan informasi |
| Comfortable | Lebih banyak whitespace          |

Density memengaruhi:

- Control height.
- Table row height.
- Card padding.
- Navigation item height.
- Form spacing.
- Widget spacing.

Jangan membuat density dengan mengecilkan semua font.

### 5.4. Container Width

| Layout       | Ukuran                    |
| ------------ | ------------------------- |
| Mobile       | Full width                |
| Tablet       | Full width dengan padding |
| Desktop      | Maksimal 1440px           |
| Wide desktop | Maksimal 1600px           |

Dashboard yang membutuhkan tabel atau analytics lebar dapat memakai full-width content area.

Jangan memaksakan max-width yang membuat tabel sempit.

### 5.5. Layout Templates vs Sidebar Variants

Bedakan:

**Layout template:**

- Dashboard shell.
- Settings layout.
- Auth layout.

**Sidebar variant:**

- Expanded.
- Collapsed.
- Icon-only.
- Floating.

**Content width:**

- Contained.
- Full-width.

Split-panel layout adalah optional future. Jangan mencampur istilah layout template dengan sidebar variant.

---

## 6. Border Radius, Border & Shadow

### 6.1. Border Radius

Base radius saat ini:

```css
:root {
  --radius: 0.625rem;
}
```

Turunan:

| Token          | Nilai |
| -------------- | ----: |
| `--radius-sm`  |   6px |
| `--radius-md`  |   8px |
| `--radius-lg`  |  10px |
| `--radius-xl`  |  14px |
| `--radius-2xl` |  18px |
| `--radius-3xl` |  22px |
| `--radius-4xl` |  26px |

Rekomendasi pemakaian:

| Elemen        | Radius        |
| ------------- | ------------- |
| Small control | 6px           |
| Button        | 8px           |
| Input         | 8px           |
| Card          | 10px          |
| Dropdown      | 10px          |
| Dialog        | 14px          |
| Badge         | 6px atau pill |
| Avatar        | Circle        |

Radius harus berasal dari token agar dapat dikustomisasi.

### 6.2. Border

- Border membantu membedakan elemen.
- Gunakan border dekoratif yang soft (alpha sekitar 8-10%).
- Gunakan `--input` yang soft; fill lembut membantu batas kontrol.
- Jangan menambah border pada setiap elemen.
- Gunakan semantic border token.
- Hindari border terlalu kontras.
- Focus ring berbeda dari border normal.

### 6.3. Shadow & Elevation

| Elevation | Penggunaan                    |
| --------- | ----------------------------- |
| None      | Flat card dan content section |
| Subtle    | Card tertentu                 |
| Medium    | Dropdown dan popover          |
| High      | Modal dan floating dialog     |

Pendekatan mixed:

- Card informasi biasa memakai border tanpa shadow.
- KPI card memakai surface dan border.
- Dropdown membutuhkan elevation.
- Dialog memiliki elevation lebih tinggi.
- Floating navigation dan command palette memiliki elevation jelas.

Jangan memakai shadow hanya untuk dekorasi.

---

## 7. Application Layout

### 7.1. Struktur

```text
Application
├── Sidebar
│   ├── Brand / Logo
│   ├── Workspace Selector
│   ├── Primary Navigation
│   ├── Secondary Navigation
│   └── Sidebar Footer
│
├── Main Area
│   ├── Topbar
│   │   ├── Sidebar Toggle
│   │   ├── Breadcrumb
│   │   ├── Global Search
│   │   ├── Quick Actions
│   │   ├── Notifications
│   │   └── User Profile
│   │
│   └── Content Area
│       ├── Page Header
│       ├── Page Actions
│       └── Page Content
│
└── Global Overlays
    ├── Command Palette
    ├── Dialogs
    ├── Drawers
    ├── Popovers
    └── Toast Notifications
```

### 7.2. Sidebar

Default: **Collapsible**.

Kondisi desktop:

**Expanded**

- Logo dan nama aplikasi.
- Label navigation.
- Icon navigation.
- Group navigation.
- Active state.
- Workspace selector jika diperlukan.

**Collapsed**

- Icon navigation.
- Tooltip setiap item.
- Active state tetap terlihat.
- Group separator jelas.

**Icon-only**

- Icon tanpa label.
- Brand mark minimal.
- Cocok untuk area kerja padat.

**Floating**

- Panel dengan margin.
- Elevation.
- Lebar setara expanded.
- Tidak menempel penuh ke tepi.

Ukuran:

| Kondisi       |               Lebar |
| ------------- | ------------------: |
| Expanded      |               256px |
| Collapsed     |                72px |
| Icon-only     |                64px |
| Floating      |      256px + margin |
| Mobile drawer | Viewport, max 320px |

Behavior:

- Toggle buka/tutup.
- Preferensi tersimpan.
- Submenu.
- Active route jelas.
- Hover tidak menyerupai active.
- Tooltip pada mode collapsed/icon-only.
- Item tidak terpotong tanpa mekanisme jelas.

Mobile: sidebar menjadi drawer.

Drawer harus:

- Backdrop.
- Tombol close.
- Escape.
- Focus management.
- Konten belakang tidak interaktif saat terbuka.

### 7.3. Topbar

Gaya: **Advanced**.

Komponen:

1. Sidebar toggle.
2. Breadcrumb.
3. Global search.
4. Command palette trigger.
5. Quick actions.
6. Notification center.
7. User profile menu.

Topbar tetap ringkas. Pada viewport kecil, fitur dapat pindah ke overflow menu.

### 7.4. Breadcrumb

- Menunjukkan hierarchy.
- Halaman aktif bukan link.
- Jangan terlalu banyak level.
- Truncation untuk path panjang.
- Label mudah dipahami.

### 7.5. Page Header

```text
Page Header
├── Breadcrumb
├── Title
├── Description
└── Actions
```

Contoh:

```text
Dashboard
Overview of your business performance.

[Date Range] [Export]
```

- Title menjelaskan konteks.
- Description opsional.
- Actions konsisten.
- Mobile: actions pindah baris atau overflow.

### 7.6. Phase 3 Shell Notes

Implementasi Phase 3:

- Sidebar mode disimpan di `AppearanceConfig.sidebar.variant`.
- Layout menu berada di footer sidebar dan memakai `updateAppearance`.
- Breadcrumb hanya di topbar; Page Header tidak mengulang breadcrumb.
- Topbar desktop: toggle, breadcrumb, search, theme, notification, user.
- Topbar mobile: menu, brand mark, search, theme, notification, avatar.
- Global search membuka command palette yang sama.
- Command palette Phase 3 hanya mencari halaman/modul; actions menyusul Phase 10.
- Quick Actions belum ditampilkan karena belum ada module action nyata.
- Phase 5 menambahkan auth guard, module permission guard, dan navigation filtering tanpa mengubah visual shell lain.
- `/` redirect ke `/dashboard`; preview design system di `/design-system`.

### 7.7. Auth Layout

Auth memakai split-screen editorial, bukan card bertumpuk.

```text
Desktop
┌──────────────────────────┬──────────────────────────┐
│ Brand panel              │ Form panel               │
│ - Brand mark             │ - Satu h1                │
│ - Statement besar        │ - Deskripsi               │
│ - 5 demo role rows       │ - Form                    │
│ - Demo note              │ - Secondary action        │
└──────────────────────────┴──────────────────────────┘

Mobile
┌──────────────────────────┐
│ Compact brand header     │
├──────────────────────────┤
│ Form panel               │
└──────────────────────────┘
```

Aturan:

- Brand panel `bg-muted/30`, form panel `bg-background`, divider vertikal tipis.
- Statement memakai type display `clamp()` dengan tracking negatif. Tidak memakai eyebrow badge atau label dekoratif di atas judul.
- Demo account rows memakai nomor urut, nama, role, dan deskripsi singkat. Row interaktif hanya pada login.
- Form width maksimal `max-w-md`, input dan tombol utama minimal 44px.
- Mobile menampilkan compact brand header dan demo account grid di form login.
- State panel memakai satu surface dengan semantic heading, bukan card bertumpuk.
- Tidak memakai gradient dekoratif, blob, foto stok, atau ilustrasi generik.
- Focus ring terlihat. Error `role="alert"`. Password memiliki tombol show/hide berlabel.
- Motion hanya entrance satu kali dan press feedback. Reduced motion dihormati.

---

## 8. Dashboard Grid & Widgets

### 8.1. Grid

Gunakan responsive CSS Grid.

| Viewport     | Kolom |
| ------------ | ----: |
| Mobile       |     1 |
| Tablet       |     2 |
| Desktop      |   3–4 |
| Wide desktop |   4–6 |

Jumlah kolom mengikuti jenis widget, bukan dipaksa seragam.

### 8.2. Widget Types

1. KPI / Metric Card.
2. Line Chart.
3. Area Chart.
4. Bar Chart.
5. Pie / Donut Chart.
6. Data Table.
7. Activity Feed.
8. Recent Transactions.
9. Progress.
10. Quick Action.

### 8.3. Mixed Card Strategy

| Widget        | Pendekatan                        |
| ------------- | --------------------------------- |
| KPI           | Surface minimal, angka dominan    |
| Chart         | Card dengan heading dan kontrol   |
| Table         | Surface terstruktur dengan border |
| Activity Feed | List-based, minim dekorasi        |
| Quick Actions | Compact action panel              |
| Progress      | Visual progress dengan label      |

Setiap widget memiliki:

- Judul.
- Deskripsi opsional.
- Konten.
- Action opsional.
- Loading state.
- Empty state.
- Error state jika membutuhkan data.

### 8.4. Widget Customization

Dashboard preset menentukan:

- Widget yang tampil.
- Urutan.
- Grid span.
- Size.
- Default date range.

Default preset berasal dari `AppConfig.dashboardPreset`. Dashboard menyediakan preview selector yang disimpan di localStorage `uad-dashboard-preset-v1`. Tidak ada route per preset dan tidak ada editor urutan atau visibility pada Phase 6.

Perubahan layout pengguna, jika diimplementasikan, dikelola melalui dashboard configuration, bukan hardcoded per halaman.

### 8.5. Phase 6 Dashboard Direction

Arah visual: **executive operations**.

- Data-first, bukan landing page.
- Satu focal point: primary metric surface lebar berisi 1 KPI utama dan 3 KPI pendukung.
- Grid 12 kolom desktop, 2 kolom tablet, 1 kolom mobile.
- Tinggi widget bervariasi, tetapi surface dalam satu baris tetap sejajar.
- Surface memakai border tipis, radius token, shadow minimal.
- Chart memakai Recharts dan palette yang mengikuti theme preset.
- Quick actions berupa control panel ringkas, bukan card grid landing page.
- Tidak memakai gradient dekoratif, blob, glassmorphism, glow, atau ilustrasi generik.
- `Demo data` badge adalah label fungsional.
- Warna accent hanya pada primary metric, chart 1, link aktif, dan focus.
- Dark mode tetap terbaca.
- Chart animation dimatikan. Motion hanya hover, press, dan focus.

---

## 9. Data Visualization

### 9.1. Arah

Chart memakai **Adaptive Visualization**. Jenis chart mengikuti data dan tujuan analisis.

Jangan memakai satu jenis chart untuk semua kebutuhan.

### 9.2. Chart Guidelines

| Chart          | Penggunaan                      |
| -------------- | ------------------------------- |
| Line           | Tren waktu                      |
| Area           | Volume dan perubahan akumulatif |
| Bar            | Perbandingan kategori           |
| Horizontal Bar | Ranking atau label panjang      |
| Donut          | Komposisi kategori terbatas     |
| Pie            | Komposisi sederhana             |
| Scatter        | Hubungan antar variabel         |
| Stacked Bar    | Komposisi beberapa seri         |

### 9.3. Visual Rules

- Gridline subtle.
- Label mudah dibaca.
- Legend hanya jika perlu.
- Tooltip jelas.
- Warna seri konsisten.
- Hindari terlalu banyak series.
- Tanpa efek 3D.
- Hindari gradient tanpa tujuan analitis.
- Format angka dan tanggal konsisten.
- Fallback jika data kosong.
- Jangan mengandalkan warna saja; sediakan tooltip, label, pola, atau bentuk.

### 9.4. Chart Palette

Lima token:

```css
:root {
  --chart-1: ...;
  --chart-2: ...;
  --chart-3: ...;
  --chart-4: ...;
  --chart-5: ...;
}
```

Phase 6 memasang palette per theme preset:

| Theme            | Chart 1             | Chart 2 | Chart 3 | Chart 4 | Chart 5 |
| ---------------- | ------------------- | ------- | ------- | ------- | ------- |
| default          | primary ink         | slate   | amber   | teal    | rose    |
| modern-blue      | primary blue        | cyan    | amber   | emerald | rose    |
| violet-saas      | primary violet      | indigo  | pink    | teal    | amber   |
| emerald-business | primary emerald     | teal    | amber   | sky     | rose    |
| neutral-minimal  | primary charcoal    | slate   | olive   | clay    | sand    |
| high-contrast    | primary black/white | red     | blue    | green   | purple  |

Chart 1 mengikuti `var(--primary)`. Chart 2 sampai 5 memakai token `--chart-2..5` dengan varian light/dark. Custom chart palette selector belum tersedia; targetnya Phase 9.

Palette harus dapat dibedakan di light dan dark theme.

### 9.5. Responsiveness

- Chart mengikuti parent container.
- Label sumbu disederhanakan di mobile.
- Legend dapat pindah ke bawah.
- Tooltip tidak terpotong viewport.
- Hindari fixed size berlebihan.
- Empty state jika tidak ada data.

---

## 10. Component Design Guidelines

Semua komponen memakai design token. Katalog dan API ada di [COMPONENTS.md](./COMPONENTS.md).

### 10.1. Buttons

Variants:

| Variant     | Fungsi              |
| ----------- | ------------------- |
| Default     | Primary action      |
| Secondary   | Secondary action    |
| Outline     | Alternative action  |
| Ghost       | Low-emphasis action |
| Destructive | Dangerous action    |
| Link        | Navigation action   |

Sizes:

- `xs`.
- `sm`.
- Default.
- `lg`.
- `icon`.
- `icon-xs`.
- `icon-sm`.
- `icon-lg`.

Ketentuan:

- Label jelas.
- Icon-only wajib punya accessible name.
- Loading state.
- Disabled state terlihat.
- Jangan semua button primary.

### 10.2. Inputs & Forms

Controls:

- Input.
- Textarea.
- Select.
- Checkbox.
- Radio.
- Switch.
- Date picker.
- Combobox.

Setiap field mendukung:

```text
Label
Input
Helper Text
Error Message
Disabled State
Required Indicator
```

- Label tidak boleh hanya placeholder.
- Error menjelaskan masalah.
- Validasi tidak hanya warna.
- Required ditandai konsisten.
- Focus terlihat.

### 10.3. Cards

Card mengelompokkan informasi yang berhubungan.

Variants:

- Default.
- Flat.
- Elevated.
- Interactive.
- Metric.
- Widget.

Jangan membungkus setiap elemen dengan card.

### 10.4. Badges

Untuk status dan kategori.

Variants:

- Default.
- Secondary.
- Success.
- Warning.
- Destructive.
- Info.
- Outline.

Badge harus punya teks jelas. Hindari warna mencolok untuk informasi tidak penting.

### 10.5. Data Tables

Phase 9 memakai DataTable dua mode: server-side untuk Users/Support dan client-side untuk Reports. Column visibility, ordering, resizing, faceted filter, dan CSV export tersedia.

Visual Phase 9:

- Column menu berisi visibility checkbox, Move left/right, Clear sorting, dan Reset layout.
- Facet filter memakai popover checkbox multi-select dan count badge pada trigger.
- Chip filter individual memakai badge outline dengan tombol X.
- Resize handle berupa garis tipis di tepi kanan header, hanya desktop.
- Prioritas multi-sort memakai badge angka kecil di samping ikon sort.
- Export CSV memakai icon Download dan label yang berubah saat proses.
- Import users memakai dialog dengan ringkasan valid/invalid, preview tabel, dan status badge.

Visual:

- Header hierarchy jelas.
- Row height mengikuti density.
- Border subtle.
- Hover mudah dibedakan.
- Selected row jelas.
- Numeric column rata kanan.
- Long text truncation terkendali.
- Action column tidak dominan.

Fitur:

- Sorting.
- Filtering.
- Multi-filter.
- Pagination.
- Column visibility.
- Column resizing.
- Column reordering.
- Row selection.
- Bulk actions.
- Export.
- Client-side dan server-side mode.
- Layout kolom persisten per tabel.
- CSV export dan import users.

State:

- Loading.
- Empty.
- Error.
- No search results.
- No filter results.
- Selected rows.

Mobile: gunakan strategi responsive yang sesuai. Jangan mengecilkan tabel desktop.

### 10.6. Dialogs & Drawers

Dialog untuk:

- Konfirmasi.
- Form singkat.
- Detail ringkas.
- Tindakan penting.

Drawer untuk:

- Form panjang.
- Filter kompleks.
- Detail record.
- Mobile interaction.

Ketentuan:

- Focus trap.
- Escape.
- Backdrop.
- Accessible title.
- Descriptive action label.
- Sheet memakai padding 20-24px agar konten tidak menempel ke tepi.

### 10.7. Dropdowns & Popovers

- Elevation cukup.
- Keyboard support.
- Focus state.
- Tidak terpotong container.
- Ukuran mengikuti konten.
- Animasi tidak berlebihan.

### 10.8. Tabs

- Active state jelas.
- Keyboard navigation.
- Label ringkas.
- Jangan terlalu banyak tab.
- Mobile: horizontal scroll jika perlu.

### 10.9. Notifications & Toasts

Gunakan Sonner untuk feedback singkat.

Jenis:

- Success.
- Error.
- Warning.
- Info.
- Loading.

### 10.11. Phase 9 Data Experience

- Users memakai server mode dengan facet Status/Role, multi-sort, column layout, export, dan import CSV.
- Reports memakai client mode dengan filter lokal, sort terkontrol, column layout, dan export.
- Support memakai server mode dengan facet Status/Priority/Category, column layout, dan export.
- Audit Logs hanya memakai facet Action/Actor; tidak memakai column controls atau export baru.
- Role aksi selalu terlihat dan berada di urutan terakhir.
- Mobile tetap memakai kartu `mobileRow`; resize dan reorder tidak ditampilkan.
- Empty, error, no-result, partial import, dan export error memakai feedback yang sudah ada.

Toast bukan satu-satunya tempat untuk informasi penting yang harus tetap tersedia.

### 10.10. Phase 8 Advanced Modules

- Analytics memakai KPI grid, chart card, dan breakdown table. Preset aktif terpisah dari Dashboard.
- Reports memakai DataTable untuk list dan tabel dinamis di detail. CSV adalah aksi utama; PDF ditampilkan disabled.
- Files memakai folder tree desktop dan Sheet mobile, grid 2 kolom di 320/390, list DataTable, serta detail Sheet.
- Billing memakai tab link dengan query `?tab=`, current plan card, usage meters, invoice detail dialog, dan plan comparison dialog.
- Audit Logs memakai DataTable padat dan detail Sheet. IP selalu diberi label mock.
- Support memakai ticket queue, timeline pesan, status control, FAQ `<details>`, dan feedback dialog.
- Status, priority, dan category selalu memakai teks + badge; warna bukan satu-satunya sinyal.
- File upload dan plan/payment dialogs menjelaskan batas demo secara eksplisit.

---

## 11. Interaction & Motion

### 11.1. Interaction States

Setiap komponen interaktif memiliki:

- Default.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.
- Selected.
- Error jika relevan.

State memakai semantic token.

### 11.2. Transition

| Interaction |    Durasi |
| ----------- | --------: |
| Hover       | 100–150ms |
| Button      | 100–150ms |
| Dropdown    | 120–180ms |
| Dialog      | 150–200ms |
| Sidebar     | 180–220ms |

Gunakan easing natural.

### 11.3. Motion Rules

- Animasi mendukung pemahaman.
- Hindari animasi berulang tanpa alasan.
- Jangan animasi besar di setiap page transition.
- Loading sederhana.
- Sidebar transition cepat.
- Dialog/drawer motion tidak mengganggu.
- `tw-animate-css` untuk animasi dasar. `motion` untuk animasi kompleks, planned.

### 11.4. Reduced Motion

Hormati `prefers-reduced-motion`.

Ketika aktif:

- Kurangi/hilangkan transisi non-esensial.
- Hindari animasi berulang.
- Pertahankan feedback fungsional.
- Jangan andalkan motion sebagai satu-satunya petunjuk.

### 11.5. Command Palette

- Shortcut `Ctrl + K` / `Cmd + K`.
- Pencarian halaman dan aksi.
- Keyboard navigation.
- Shortcut relevan.
- Empty state.
- Loading state jika async.
- Kategori hasil jika perlu.

Hindari konflik shortcut browser/OS.

### 11.6. Global Search

- Input jelas.
- Pencarian kategori.
- Hasil relevan.
- Empty state.
- Keyboard navigation.
- Loading feedback.

### 11.7. Theme Hotkey

`ThemeProvider` saat ini memiliki hotkey `D` untuk toggle light/dark.

- Diabaikan saat fokus di input, textarea, select, atau contenteditable.
- Diabaikan saat ada modifier key.
- Ini shortcut demo, bukan shortcut produk utama.
- Dokumentasikan di COMPONENTS dan DEVELOPMENT.

---

## 12. Responsive Design

### 12.1. Breakpoints

Gunakan breakpoint default Tailwind CSS 4.

| Breakpoint | Minimum width | Target        |
| ---------- | ------------: | ------------- |
| `sm`       |         640px | Large mobile  |
| `md`       |         768px | Tablet        |
| `lg`       |        1024px | Small desktop |
| `xl`       |        1280px | Desktop       |
| `2xl`      |        1536px | Wide desktop  |

PRD device matrix adalah target QA viewport, bukan breakpoint tambahan.

### 12.2. QA Viewports

- 320px.
- 375px.
- 768px.
- 1024px.
- 1280px.
- 1440px.
- 1920px.

### 12.3. Mobile

- Single-column content.
- Sidebar drawer.
- Compact topbar.
- Touch-friendly control.
- Card stacking.
- Table responsive strategy.
- No horizontal overflow.

### 12.4. Tablet

- Two-column grid jika memungkinkan.
- Sidebar collapsed.
- Topbar menyederhanakan action.
- Chart menyesuaikan ukuran.
- Form satu atau dua kolom.

### 12.5. Desktop

- Collapsible sidebar.
- Advanced topbar.
- Multi-column dashboard.
- Advanced data table.
- Multi-widget analytics.
- Optimalisasi ruang kerja.

### 12.6. Wide Desktop

- Pemanfaatan ruang proporsional.
- Grid fleksibel.
- Chart dan tabel lebih lebar.
- Hindari konten terlalu melebar.

### 12.7. Responsive Rules

- Jangan hanya mengubah ukuran font.
- Jangan menyembunyikan informasi penting tanpa alternatif.
- Gunakan overflow menu.
- Horizontal scroll hanya jika perlu.
- Dialog/popover tetap dalam viewport.
- Uji mobile, tablet, desktop, wide desktop.

---

## 13. Accessibility — WCAG 2.2 AA

### 13.1. Color Contrast

- Normal text: 4.5:1.
- Large text: 3:1.
- UI component dan graphical object: 3:1 jika diperlukan untuk identifikasi.

Custom theme harus melalui contrast validation.

### 13.2. Keyboard Navigation

Semua fungsi utama dapat digunakan tanpa mouse.

Dukung:

- Tab.
- Shift + Tab.
- Enter.
- Space.
- Escape.
- Arrow keys untuk komponen yang sesuai.

### 13.3. Focus Visibility

- Visible focus ring.
- Jangan hilangkan outline tanpa pengganti.
- Focus berbeda dari hover.
- Focus tidak tertutup sticky header/overlay.

### 13.4. Touch Targets

Minimum WCAG 2.2 AA: 24 × 24 CSS pixel, dengan pengecualian dan spacing yang berlaku.

Untuk mobile, prioritaskan 40–44px pada kontrol utama.

### 13.5. Semantic HTML

Gunakan:

- `header`
- `nav`
- `main`
- `aside`
- `section`
- `footer`
- `button`
- `form`
- `label`
- `table`

Jangan memakai `div` sebagai pengganti elemen semantik tanpa alasan.

### 13.6. Screen Reader

- Semua input punya label.
- Icon-only button punya accessible name.
- Gunakan `aria-label` atau `aria-labelledby` jika perlu.
- Live region untuk feedback dinamis.
- Dialog punya title yang dikenali.
- Jangan memakai ARIA jika semantic HTML cukup.

---

## 14. Theme Engine & Customization

### 14.1. Theme Modes

Sistem mendukung:

- Light.
- Dark.
- System.

Tidak ada mode `custom`. Custom adalah customization, bukan mode keempat.

System mengikuti preferensi OS.

### 14.2. Customization Scope

| Kategori      | Opsi                                     |
| ------------- | ---------------------------------------- |
| Theme mode    | Light, Dark, System                      |
| Accent color  | Preset dan custom HEX                    |
| Theme preset  | Preset visual                            |
| Border radius | Sharp, Subtle, Modern, Rounded           |
| Density       | Compact, Balanced, Comfortable           |
| Sidebar       | Expanded, Collapsed, Icon-only, Floating |
| Typography    | Font family dan konfigurasi terkait      |
| Surface       | Flat, Subtle, Layered                    |
| Chart palette | Preset dan custom palette                |

### 14.3. Theme Presets

Preset awal:

- Default Enterprise.
- Modern Blue.
- Violet SaaS.
- Emerald Business.
- Neutral Minimal.
- High Contrast.

Preset adalah konfigurasi awal, bukan batasan customization.

### 14.4. Theme Configuration

Tipe kanonik `ThemeConfig` ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §12.2.

Jangan menduplikasi interface di dokumen ini. DESIGN hanya menjelaskan opsi UX dan nilai visual.

### 14.5. Persistence

- Preference bertahan setelah reload.
- Mekanisme konsisten.
- Hindari flash of incorrect theme.
- System mode mengikuti perangkat.
- Validasi sebelum apply.
- Reset ke default.
- Jangan mengasumsikan backend.

Versi awal: local storage. Arsitektur harus memungkinkan penyimpanan backend di masa depan.

### 14.6. Theme Preview

Sediakan:

- Live preview.
- Apply.
- Cancel.
- Reset.
- Preset selector.

Preview tidak mengubah konfigurasi permanen sebelum konfirmasi jika ada alur apply/cancel.

---

## 15. Loading, Empty, Error & Feedback States

Setiap halaman/komponen data memiliki state jelas.

### 15.1. Loading

- Skeleton.
- Inline spinner.
- Button loading.
- Progress indicator jika sesuai.

Hindari spinner besar untuk seluruh halaman jika hanya sebagian konten dimuat.

### 15.2. Empty

Empty state menjelaskan:

1. Apa yang belum tersedia.
2. Mengapa kondisi muncul jika diketahui.
3. Aksi yang dapat dilakukan.

Contoh:

```text
No transactions yet

Transactions will appear here once they are available.

[View Documentation]
```

### 15.3. Error

- Pesan dapat dipahami.
- Tanpa detail teknis internal.
- Aksi pemulihan jika memungkinkan.
- Retry jika sesuai.

### 15.4. Feedback

- Toast untuk hasil tindakan singkat.
- Inline error untuk validasi form.
- Dialog untuk konfirmasi penting.
- Banner untuk informasi yang perlu terlihat.

---

## 16. Component & Styling Implementation Rules

### 16.1. Component Architecture

Gunakan reusable dan composable.

Penempatan folder ada di [ARCHITECTURE.md](./ARCHITECTURE.md) §4. Katalog ada di [COMPONENTS.md](./COMPONENTS.md).

Tanggung jawab:

- `components/ui/`: primitive UI.
- `components/layout/`: app shell, sidebar, header, page header.
- `components/navigation/`: command palette, global search, notification menu, user menu.
- `components/data-display/`: table, chart, metric, feed.
- `components/feedback/`: empty, error, loading, confirmation.
- `components/overlays/`: dialog, drawer, dropdown, popover, tooltip.
- `components/theme/`: theme provider, switcher, customizer.

### 16.2. Styling Rules

- Tailwind CSS 4.
- Semantic CSS variable.
- shadcn/ui 4 di atas Base UI.
- Lucide React untuk icon.
- Recharts untuk chart, planned.
- Motion hanya jika perlu, planned.
- Hindari inline style untuk nilai token.
- Hindari duplikasi style antarhalaman.
- Hindari hardcoded color di komponen bisnis.

Tailwind 4 memakai CSS-first configuration. Tidak ada `tailwind.config.ts`. Token didefinisikan di `app/globals.css` melalui `@theme inline`.

### 16.3. Component Customization

- Variasi visual memakai variant system.
- Jangan membuat komponen duplikat dengan fungsi sama.
- Komponen dapat dikomposisikan tanpa mengubah internal.
- Ikuti API komponen yang dihasilkan shadcn/Base UI. Base UI memakai pola `render`, bukan asumsi `asChild` Radix.

### 16.4. Next.js Rendering

- Server Components default.
- Client Components untuk interaksi/browser state.
- Theme provider, sidebar, command palette, chart, form memakai Client Components.
- Jangan menjadikan seluruh aplikasi Client Component.
- Theme initialization tidak boleh menyebabkan hydration mismatch.

### 16.5. Type Safety

- TypeScript strict.
- Hindari `any`.
- Interface/type untuk konfigurasi desain.
- Discriminated union jika sesuai.
- Validasi konfigurasi theme.
- Hindari type assertion tanpa alasan.

---

## 17. Design Do & Don't

### 17.1. DO

- Gunakan semantic design token.
- Gunakan Geist dan skala Tailwind.
- Pertahankan compact information layout.
- Gunakan subtle border dan radius.
- Buat sidebar collapsible.
- Pertahankan topbar fungsional dan ringkas.
- Gunakan adaptive chart.
- Buat responsive behavior jelas.
- Sediakan interaction state.
- Validasi custom theme terhadap accessibility.
- Buat komponen reusable.
- Gunakan spacing konsisten.
- Hormati reduced motion.
- Sediakan empty, loading, error state.

### 17.2. DON'T

- Jangan hardcode warna brand di setiap komponen.
- Jangan membuat setiap card memiliki shadow.
- Jangan memakai gradient berlebihan.
- Jangan memakai terlalu banyak radius.
- Jangan mengecilkan semua elemen demi compact.
- Jangan mengorbankan accessibility.
- Jangan membuat chart tanpa mempertimbangkan data.
- Jangan membuat layout desktop tanpa strategi mobile.
- Jangan membuat komponen interaktif tanpa keyboard support.
- Jangan menempatkan semua fitur topbar pada satu baris mobile.
- Jangan memakai warna sebagai satu-satunya indikator status.
- Jangan membuat theme customization yang memerlukan perubahan kode komponen.

---

## 18. Design Quality Checklist

### 18.1. Visual

- [ ] Semua warna dari semantic token.
- [ ] Typography mengikuti Geist dan skala Tailwind.
- [ ] Spacing mengikuti sistem.
- [ ] Radius mengikuti theme.
- [ ] Border dan shadow konsisten.
- [ ] Hierarchy jelas.
- [ ] Tidak ada dekorasi berlebihan.

### 18.2. Layout

- [ ] Sidebar mengikuti konfigurasi.
- [ ] Topbar hierarchy jelas.
- [ ] Page header konsisten.
- [ ] Content grid sesuai.
- [ ] Tidak ada horizontal overflow tidak perlu.

### 18.3. Interaction

- [ ] Hover.
- [ ] Focus.
- [ ] Active.
- [ ] Disabled.
- [ ] Loading.
- [ ] Keyboard.
- [ ] Focus management dialog/drawer.

### 18.4. Responsive

- [ ] Mobile.
- [ ] Tablet.
- [ ] Desktop.
- [ ] Wide desktop.
- [ ] Navigation mobile.
- [ ] Table mobile.
- [ ] Chart container.

### 18.5. Accessibility

- [ ] Contrast WCAG 2.2 AA.
- [ ] Semantic HTML.
- [ ] Form label.
- [ ] Icon-only accessible name.
- [ ] Focus visible.
- [ ] Keyboard navigation.
- [ ] Touch target.
- [ ] Reduced motion.

### 18.6. Theme

- [ ] Light.
- [ ] Dark.
- [ ] System.
- [ ] Accent color.
- [ ] Typography.
- [ ] Density.
- [ ] Radius.
- [ ] Sidebar variant.
- [ ] Surface.
- [ ] Chart palette.
- [ ] Konfigurasi tersimpan.
- [ ] Tanpa flash/hydration mismatch.

---

## 19. Design Acceptance Criteria

Design system siap jika:

1. Komponen utama memakai centralized token.
2. Light, Dark, System konsisten.
3. Custom accent dapat diterapkan tanpa mengubah kode komponen.
4. Typography, density, radius, sidebar, surface, chart palette dapat dikustomisasi.
5. Sidebar dan topbar konsisten di seluruh halaman.
6. Widget memiliki variasi visual sesuai fungsi.
7. Chart sesuai jenis data.
8. Semua halaman responsive.
9. Interactive component memiliki state.
10. Keyboard dan accessibility memenuhi WCAG 2.2 AA.
11. Tidak ada hardcoded styling yang menyebabkan inkonsistensi.
12. Theme preference bertahan setelah reload.

---

## 20. Final Design Direction

Karakter visual:

**Professional. Compact. Modular. Adaptive. Customizable. Accessible.**

Default: Geist, compact density, subtle radius, collapsible sidebar, advanced topbar, mixed widgets, adaptive charts.

Semua keputusan visual dibangun di atas token dan konfigurasi.

> Build a consistent design system, not a collection of individually styled pages.

Setiap halaman baru memakai fondasi yang sama. Setiap variasi dikelola melalui komponen, token, dan konfigurasi.
