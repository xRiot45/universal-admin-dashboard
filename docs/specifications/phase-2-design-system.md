# Phase 2 — Design System Technical Specification

**Universal Admin Dashboard**

| Metadata            | Detail                                                                                                                                                                                        |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dokumen             | Phase 2 Design System Technical Specification                                                                                                                                                 |
| Produk              | Universal Admin Dashboard                                                                                                                                                                     |
| Versi dokumen       | 1.0.0                                                                                                                                                                                         |
| Versi produk        | 0.0.1                                                                                                                                                                                         |
| Status              | Implemented — Verified                                                                                                                                                                        |
| Bahasa              | Indonesia                                                                                                                                                                                     |
| Terakhir diperbarui | 2026-12-08                                                                                                                                                                                    |
| Phase               | 2 — Design System                                                                                                                                                                             |
| Dokumen terkait     | [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), [DESIGN.md](../DESIGN.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [COMPONENTS.md](../COMPONENTS.md), [DEVELOPMENT.md](../DEVELOPMENT.md) |

Dokumen ini adalah spesifikasi teknis untuk Phase 2. Implementasi tidak boleh menyimpang tanpa memperbarui spec ini dan dokumen terkait.

## Daftar Isi

1. Decision Log
2. Scope & Non-Goals
3. Baseline Codebase
4. File Plan
5. Token Contract
6. Theme Config Model
7. Accent & Contrast
8. Provider & Persistence
9. Component Inventory
10. Preview Page
11. Testing
12. Implementation Order
13. Verification & Acceptance
14. Documentation Updates
15. Risks & Trade-offs

---

## 1. Decision Log

Keputusan berikut sudah dikonfirmasi sebelum spec ditulis.

| Topik           | Keputusan                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------- |
| Spec            | Satu file `docs/specifications/phase-2-design-system.md`                                                 |
| Lokasi kode     | `lib/types`, `lib/config`, `lib/utils`, `components/theme`                                               |
| Theme state     | `next-themes` untuk mode; React Context + localStorage untuk appearance                                  |
| Kontrol Phase 2 | Mode, preset, accent, radius, density                                                                    |
| Accent          | Preset + custom HEX; foreground otomatis; Apply diblokir jika kontras gagal                              |
| Preset          | 6 preset: Default Enterprise, Modern Blue, Violet SaaS, Emerald Business, Neutral Minimal, High Contrast |
| Nilai warna     | Turunan OKLCH Tailwind CSS 4                                                                             |
| Radius          | `sharp`, `subtle`, `modern`, `rounded`                                                                   |
| Density         | `compact`, `balanced`, `comfortable`; diterapkan ke Button, Input, Card, Table, dan preview              |
| Surface         | Token mapping disiapkan; selector ditunda Phase 7                                                        |
| Sidebar         | Token disiapkan; selector ditunda Phase 3/7                                                              |
| Typography      | Token disiapkan; selector ditunda Phase 7                                                                |
| Chart palette   | Ditunda Phase 6/7                                                                                        |
| Preview         | `/` diganti Design System Preview sementara                                                              |
| Testing         | Vitest untuk logic; RTL/Playwright tetap Phase 11                                                        |
| Customizer      | Draft + live preview + Apply/Cancel/Reset                                                                |
| ThemeSwitcher   | Dropdown + segmented control                                                                             |

---

## 2. Scope & Non-Goals

### 2.1. Scope

- Menambah semantic token `success`, `warning`, `info`.
- Menyediakan token radius, density, dan surface.
- Menyediakan 6 preset theme.
- Menyediakan theme provider, appearance context, persistence, dan FOUC prevention.
- Menyediakan accent color kustom + contrast validation.
- Menghasilkan 21 primitive shadcn/ui.
- Menyediakan ThemeSwitcher, ThemeCustomizer, selector, dan preview.
- Menyediakan Vitest untuk logic theme.
- Memperbarui dokumentasi komponen dan status Phase 2.

### 2.2. Non-Goals

- App shell, sidebar, topbar, breadcrumb, mobile nav.
- Auth, data layer, registry aplikasi, mock repository.
- Chart dan Recharts.
- Advanced data table.
- Typography selector.
- Surface selector.
- Chart palette selector.
- Sidebar variant selector.
- RTL component tests.
- Playwright/E2E.
- Production theme backend.

---

## 3. Baseline Codebase

Bagian ini mencatat kondisi awal sebelum Phase 2. Status akhir ada di dokumen ini dan [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md).

| Item          | Kondisi                                                                 |
| ------------- | ----------------------------------------------------------------------- |
| Framework     | Next.js 16.4.6 App Router                                               |
| React         | 19.3.1                                                                  |
| TypeScript    | Strict                                                                  |
| Tailwind      | CSS 4, `@theme inline`                                                  |
| UI            | shadcn 4, style `base-vega`                                             |
| Primitive     | `@base-ui/react` 1.9.0                                                  |
| Theme mode    | `next-themes` 0.4.6                                                     |
| Utility       | `cn` dari package `cn`, re-export di `lib/utils.ts`                     |
| Button        | Ada di `components/ui/button.tsx`; masih `import { cn } from "cn"`      |
| ThemeProvider | Ada di `components/theme-provider.tsx`; berisi hotkey `D`               |
| Home          | `app/page.tsx` masih placeholder starter                                |
| Token         | Light/dark shadcn neutral; `--radius: 0.625rem`; belum ada status token |
| Test          | Belum ada test runner (sebelum Phase 2)                                 |

### 3.1. Aturan Baseline

- Tidak menambah runtime dependency baru.
- `cn` sudah tersedia; shadcn dry-run hanya memerlukan `cn`.
- Base UI memakai pola `render`, bukan `asChild` Radix.
- Komponen shadcn adalah source code milik proyek; modifikasi harus terdokumentasi.
- Tailwind 4 tidak memakai `tailwind.config.ts`.

---

## 4. File Plan

### 4.1. Create

```text
docs/specifications/phase-2-design-system.md

lib/types/theme.ts
lib/config/theme.ts
lib/utils/color.ts
lib/utils/theme-storage.ts
lib/utils/theme-apply.ts
lib/utils/theme-script.ts

hooks/use-mounted.ts

components/theme/theme-provider.tsx
components/theme/appearance-provider.tsx
components/theme/theme-hotkey.tsx
components/theme/theme-switcher.tsx
components/theme/theme-customizer.tsx
components/theme/preset-selector.tsx
components/theme/accent-color-picker.tsx
components/theme/radius-selector.tsx
components/theme/density-selector.tsx
components/theme/theme-preview.tsx
components/theme/index.ts

components/ui/input.tsx
components/ui/textarea.tsx
components/ui/select.tsx
components/ui/checkbox.tsx
components/ui/radio-group.tsx
components/ui/switch.tsx
components/ui/label.tsx
components/ui/card.tsx
components/ui/badge.tsx
components/ui/tabs.tsx
components/ui/table.tsx
components/ui/skeleton.tsx
components/ui/separator.tsx
components/ui/avatar.tsx
components/ui/scroll-area.tsx
components/ui/dialog.tsx
components/ui/alert-dialog.tsx
components/ui/sheet.tsx
components/ui/dropdown-menu.tsx
components/ui/popover.tsx
components/ui/tooltip.tsx

vitest.config.ts
tests/unit/theme/color.test.ts
tests/unit/theme/theme-config.test.ts
tests/unit/theme/theme-storage.test.ts
tests/unit/theme/theme-apply.test.ts
tests/unit/theme/theme-script.test.ts
```

### 4.2. Modify

```text
app/globals.css
app/layout.tsx
app/page.tsx
components/ui/button.tsx
package.json
bun.lock

docs/ARCHITECTURE.md
docs/DESIGN.md
docs/COMPONENTS.md
docs/IMPLEMENTATION_PLAN.md
README.md
```

### 4.3. Move / Delete

```text
components/theme-provider.tsx
  -> components/theme/theme-provider.tsx
```

Setelah import baru diverifikasi, file lama dihapus.

### 4.4. Tidak Disentuh

```text
app/(auth)
app/(dashboard)
features/
infrastructure/
composition/
stores/
```

---

## 5. Token Contract

### 5.1. Semantic Status Tokens

Tambahkan ke `:root` dan `.dark`:

| Token                  | Light                        | Dark                         |
| ---------------------- | ---------------------------- | ---------------------------- |
| `--success`            | `oklch(52.7% 0.154 150.069)` | `oklch(79.2% 0.209 151.711)` |
| `--success-foreground` | `oklch(98.5% 0 none)`        | `oklch(14.5% 0 none)`        |
| `--warning`            | `oklch(55.5% 0.163 48.998)`  | `oklch(82.8% 0.189 84.429)`  |
| `--warning-foreground` | `oklch(98.5% 0 none)`        | `oklch(14.5% 0 none)`        |
| `--info`               | `oklch(50% 0.134 242.749)`   | `oklch(74.6% 0.16 232.661)`  |
| `--info-foreground`    | `oklch(98.5% 0 none)`        | `oklch(14.5% 0 none)`        |

Tambahkan mapping ke `@theme inline`:

```css
--color-success: var(--success);
--color-success-foreground: var(--success-foreground);
--color-warning: var(--warning);
--color-warning-foreground: var(--warning-foreground);
--color-info: var(--info);
--color-info-foreground: var(--info-foreground);
```

Konsekuensi:

- `bg-success`, `text-success`, `border-warning`, `bg-info/10` tersedia.
- Badge dapat memakai varian `success`, `warning`, `info`.
- Status tidak boleh mengandalkan warna saja; sertakan teks/icon.

### 5.1.1. Border & Control Surfaces

Border dekoratif harus soft. Batas kontrol tetap lebih tegas agar field dapat dikenali.

| Token      | Light                     | Dark                  | Pemakaian                   |
| ---------- | ------------------------- | --------------------- | --------------------------- |
| `--border` | `oklch(0.145 0 0 / 0.08)` | `oklch(1 0 0 / 0.10)` | Card, divider, overlay      |
| `--input`  | `oklch(0.78 0 0)`         | `oklch(0.45 0 0)`     | Batas input/select/textarea |

Aturan:

- Card dan overlay memakai `border border-border` + shadow elevation, bukan `ring-foreground/10`.
- Input, Textarea, dan Select memakai `bg-muted/25`, `border-input`, dan `focus-visible:bg-background`.
- High Contrast preset tetap mengoverride border/input dengan nilai kuat.
- Sheet memakai padding `p-5 sm:p-6`; header/footer tidak menambah padding ganda.

### 5.2. Radius Tokens

`--radius` dikendalikan oleh `data-radius` pada `<html>`.

| Radius    |      Nilai | Karakter      |
| --------- | ---------: | ------------- |
| `sharp`   |  `0.25rem` | 4px           |
| `subtle`  |   `0.5rem` | 8px           |
| `modern`  | `0.625rem` | 10px, default |
| `rounded` | `0.875rem` | 14px          |

Turunan yang sudah ada di `@theme inline` tetap dipakai:

```css
--radius-sm: calc(var(--radius) * 0.6);
--radius-md: calc(var(--radius) * 0.8);
--radius-lg: var(--radius);
--radius-xl: calc(var(--radius) * 1.4);
--radius-2xl: calc(var(--radius) * 1.8);
--radius-3xl: calc(var(--radius) * 2.2);
--radius-4xl: calc(var(--radius) * 2.6);
```

### 5.3. Density Tokens

`--density` dikendalikan oleh `data-density` pada `<html>`.

| Token                  |   Compact |  Balanced | Comfortable |
| ---------------------- | --------: | --------: | ----------: |
| `--control-height-xs`  |  `1.5rem` | `1.75rem` |      `2rem` |
| `--control-height-sm`  | `1.75rem` |    `2rem` |   `2.25rem` |
| `--control-height`     |    `2rem` | `2.25rem` |    `2.5rem` |
| `--control-height-lg`  | `2.25rem` |  `2.5rem` |   `2.75rem` |
| `--table-cell-padding` |  `0.5rem` | `0.75rem` |      `1rem` |
| `--card-padding`       |    `1rem` | `1.25rem` |    `1.5rem` |
| `--form-gap`           | `0.75rem` |    `1rem` |   `1.25rem` |

Penerapan Phase 2:

- Button: height mengikuti `--control-height-*`.
- Input dan Select trigger: height `--control-height`.
- Card: padding `--card-padding`.
- Table head/cell: padding `--table-cell-padding`.
- Preview page memakai token ini.

Komponen lain mengikuti saat dibuat di phase berikutnya.

### 5.4. Surface Tokens

Surface selector ditunda Phase 7, tetapi token disiapkan.

| Surface   | Karakter                                           |
| --------- | -------------------------------------------------- |
| `flat`    | Tanpa shadow, border tipis                         |
| `subtle`  | Border + shadow sangat halus                       |
| `layered` | Border + shadow lebih jelas untuk elemen bertumpuk |

Token:

```css
--surface-shadow: none;
--surface-border: var(--border);
```

`data-surface` tetap di-set oleh provider dari `AppearanceConfig.surface` agar struktur siap. Tidak ada selector UI di Phase 2.

### 5.5. Preset Token Matrix

Nilai warna memakai OKLCH Tailwind CSS 4. Preset hanya mengoverride token aksen kecuali disebutkan.

#### Default Enterprise

| Mode  | `--primary`        | `--primary-foreground` | `--ring`           | `--sidebar-primary` | `--sidebar-primary-foreground` |
| ----- | ------------------ | ---------------------- | ------------------ | ------------------- | ------------------------------ |
| Light | `oklch(0.205 0 0)` | `oklch(0.985 0 0)`     | `oklch(0.708 0 0)` | `oklch(0.205 0 0)`  | `oklch(0.985 0 0)`             |
| Dark  | `oklch(0.922 0 0)` | `oklch(0.205 0 0)`     | `oklch(0.556 0 0)` | `oklch(0.922 0 0)`  | `oklch(0.205 0 0)`             |

Catatan: Default Enterprise menormalkan `--sidebar-primary` dark dari biru bawaan starter menjadi neutral. Block `html[data-theme-preset="default"]` tetap dibuat walau kosong, agar test selector konsisten.

#### Modern Blue

| Mode  | `--primary`                  | `--primary-foreground` | `--ring`                     | `--sidebar-primary`          | `--sidebar-primary-foreground` |
| ----- | ---------------------------- | ---------------------- | ---------------------------- | ---------------------------- | ------------------------------ |
| Light | `oklch(54.6% 0.245 262.881)` | `oklch(98.5% 0 none)`  | `oklch(62.3% 0.214 259.815)` | `oklch(54.6% 0.245 262.881)` | `oklch(98.5% 0 none)`          |
| Dark  | `oklch(70.7% 0.165 254.624)` | `oklch(14.5% 0 none)`  | `oklch(70.7% 0.165 254.624)` | `oklch(70.7% 0.165 254.624)` | `oklch(14.5% 0 none)`          |

#### Violet SaaS

| Mode  | `--primary`                  | `--primary-foreground` | `--ring`                     | `--sidebar-primary`          | `--sidebar-primary-foreground` |
| ----- | ---------------------------- | ---------------------- | ---------------------------- | ---------------------------- | ------------------------------ |
| Light | `oklch(54.1% 0.281 293.009)` | `oklch(98.5% 0 none)`  | `oklch(60.6% 0.25 292.717)`  | `oklch(54.1% 0.281 293.009)` | `oklch(98.5% 0 none)`          |
| Dark  | `oklch(70.2% 0.183 293.541)` | `oklch(14.5% 0 none)`  | `oklch(70.2% 0.183 293.541)` | `oklch(70.2% 0.183 293.541)` | `oklch(14.5% 0 none)`          |

#### Emerald Business

| Mode  | `--primary`                  | `--primary-foreground` | `--ring`                     | `--sidebar-primary`          | `--sidebar-primary-foreground` |
| ----- | ---------------------------- | ---------------------- | ---------------------------- | ---------------------------- | ------------------------------ |
| Light | `oklch(50.8% 0.118 165.612)` | `oklch(98.5% 0 none)`  | `oklch(50.8% 0.118 165.612)` | `oklch(50.8% 0.118 165.612)` | `oklch(98.5% 0 none)`          |
| Dark  | `oklch(76.5% 0.177 163.223)` | `oklch(14.5% 0 none)`  | `oklch(76.5% 0.177 163.223)` | `oklch(76.5% 0.177 163.223)` | `oklch(14.5% 0 none)`          |

#### Neutral Minimal

| Mode  | `--primary`           | `--primary-foreground` | `--ring`              | `--sidebar-primary`   | `--sidebar-primary-foreground` |
| ----- | --------------------- | ---------------------- | --------------------- | --------------------- | ------------------------------ |
| Light | `oklch(26.9% 0 none)` | `oklch(98.5% 0 none)`  | `oklch(70.8% 0 none)` | `oklch(26.9% 0 none)` | `oklch(98.5% 0 none)`          |
| Dark  | `oklch(92.2% 0 none)` | `oklch(20.5% 0 none)`  | `oklch(55.6% 0 none)` | `oklch(92.2% 0 none)` | `oklch(20.5% 0 none)`          |

Base override:

| Token          | Light                 | Dark                  |
| -------------- | --------------------- | --------------------- |
| `--background` | `oklch(98.5% 0 none)` | `oklch(14.5% 0 none)` |
| `--card`       | `oklch(100% 0 none)`  | `oklch(20.5% 0 none)` |
| `--border`     | `oklch(92.2% 0 none)` | `oklch(26.9% 0 none)` |

#### High Contrast

| Mode  | `--primary`          | `--primary-foreground` | `--ring`             | `--sidebar-primary`  | `--sidebar-primary-foreground` |
| ----- | -------------------- | ---------------------- | -------------------- | -------------------- | ------------------------------ |
| Light | `oklch(0 0 0)`       | `oklch(100% 0 none)`   | `oklch(0 0 0)`       | `oklch(0 0 0)`       | `oklch(100% 0 none)`           |
| Dark  | `oklch(100% 0 none)` | `oklch(0 0 0)`         | `oklch(100% 0 none)` | `oklch(100% 0 none)` | `oklch(0 0 0)`                 |

Base override:

| Token                         | Light                 | Dark                  |
| ----------------------------- | --------------------- | --------------------- |
| `--background`                | `oklch(100% 0 none)`  | `oklch(0 0 0)`        |
| `--foreground`                | `oklch(0 0 0)`        | `oklch(100% 0 none)`  |
| `--card`                      | `oklch(100% 0 none)`  | `oklch(0 0 0)`        |
| `--card-foreground`           | `oklch(0 0 0)`        | `oklch(100% 0 none)`  |
| `--popover`                   | `oklch(100% 0 none)`  | `oklch(0 0 0)`        |
| `--popover-foreground`        | `oklch(0 0 0)`        | `oklch(100% 0 none)`  |
| `--secondary`                 | `oklch(97% 0 none)`   | `oklch(26.9% 0 none)` |
| `--secondary-foreground`      | `oklch(0 0 0)`        | `oklch(100% 0 none)`  |
| `--muted`                     | `oklch(97% 0 none)`   | `oklch(26.9% 0 none)` |
| `--muted-foreground`          | `oklch(20.5% 0 none)` | `oklch(100% 0 none)`  |
| `--accent`                    | `oklch(97% 0 none)`   | `oklch(26.9% 0 none)` |
| `--accent-foreground`         | `oklch(0 0 0)`        | `oklch(100% 0 none)`  |
| `--border`                    | `oklch(55.6% 0 none)` | `oklch(70.8% 0 none)` |
| `--input`                     | `oklch(55.6% 0 none)` | `oklch(70.8% 0 none)` |
| `--sidebar`                   | `oklch(100% 0 none)`  | `oklch(0 0 0)`        |
| `--sidebar-foreground`        | `oklch(0 0 0)`        | `oklch(100% 0 none)`  |
| `--sidebar-accent`            | `oklch(97% 0 none)`   | `oklch(26.9% 0 none)` |
| `--sidebar-accent-foreground` | `oklch(0 0 0)`        | `oklch(100% 0 none)`  |
| `--sidebar-border`            | `oklch(55.6% 0 none)` | `oklch(70.8% 0 none)` |
| `--sidebar-ring`              | `oklch(0 0 0)`        | `oklch(100% 0 none)`  |

### 5.6. CSS Structure

Urutan di `app/globals.css`:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

@theme inline {
  /* existing tokens + status color mappings */
}

:root {
  color-scheme: light;
  /* base tokens + status tokens + surface tokens */
}

.dark {
  color-scheme: dark;
  /* dark base tokens + status tokens */
}

html[data-radius="sharp"] {
  --radius: 0.25rem;
}
html[data-radius="subtle"] {
  --radius: 0.5rem;
}
html[data-radius="modern"] {
  --radius: 0.625rem;
}
html[data-radius="rounded"] {
  --radius: 0.875rem;
}

html[data-density="compact"] {
  --control-height-xs: 1.5rem;
  --control-height-sm: 1.75rem;
  --control-height: 2rem;
  --control-height-lg: 2.25rem;
  --table-cell-padding: 0.5rem;
  --card-padding: 1rem;
  --form-gap: 0.75rem;
}

html[data-density="balanced"] {
  --control-height-xs: 1.75rem;
  --control-height-sm: 2rem;
  --control-height: 2.25rem;
  --control-height-lg: 2.5rem;
  --table-cell-padding: 0.75rem;
  --card-padding: 1.25rem;
  --form-gap: 1rem;
}

html[data-density="comfortable"] {
  --control-height-xs: 2rem;
  --control-height-sm: 2.25rem;
  --control-height: 2.5rem;
  --control-height-lg: 2.75rem;
  --table-cell-padding: 1rem;
  --card-padding: 1.5rem;
  --form-gap: 1.25rem;
}

/* preset blocks: light pakai :not(.dark), dark pakai .dark */
html[data-theme-preset="default"] {
  /* base tokens; tidak ada override */
}
html[data-theme-preset="modern-blue"]:not(.dark) { ... }
html.dark[data-theme-preset="modern-blue"] { ... }

/* preset lain */
```

Preset block harus ditempatkan setelah `.dark` agar override bekerja.

---

## 6. Theme Config Model

### 6.1. Types

File: `lib/types/theme.ts`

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

export type SurfaceVariant = "flat" | "subtle" | "layered"

export type SidebarVariant = "expanded" | "collapsed" | "icon-only" | "floating"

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

- `AppearanceConfig` adalah bagian yang dipersist.
- `ThemeConfig` adalah bentuk runtime; `mode` berasal dari `next-themes`.
- `sidebar`, `typography`, `surface`, dan `chartPalette` memiliki default sekarang, tetapi selectornya belum dibuat.

### 6.2. Defaults

File: `lib/config/theme.ts`

```ts
export const DEFAULT_APPEARANCE: AppearanceConfig = {
  preset: "default",
  accentColor: null,
  radius: "modern",
  density: "compact",
  sidebar: { variant: "expanded" },
  typography: { fontFamily: "Geist" },
  surface: "subtle",
  chartPalette: "default",
}
```

### 6.3. Storage Schema

```ts
export const APPEARANCE_STORAGE_KEY = "uad-appearance-v1"
export const THEME_MODE_STORAGE_KEY = "uad-theme-mode"
export const APPEARANCE_STORAGE_VERSION = 1

export interface StoredAppearance {
  version: 1
  config: AppearanceConfig
}
```

Aturan:

- Key versioned.
- Data divalidasi sebelum dipakai.
- Data invalid/korup → fallback `DEFAULT_APPEARANCE`.
- Jangan menyimpan token CSS, hanya pilihan pengguna.
- `next-themes` menyimpan mode di key terpisah.
- Jangan menyimpan tanggal, user ID, atau data sensitif.

### 6.4. Preset Metadata

`lib/config/theme.ts` hanya menyimpan metadata UI:

```ts
export interface ThemePresetOption {
  id: ThemePresetId
  label: string
  description: string
  accentPreview: string
}
```

Nilai token preset berada di `app/globals.css`. Ini menghindari duplikasi token di TS dan CSS.

`accentPreview` hanya untuk swatch UI:

| Preset             | `accentPreview` |
| ------------------ | --------------- |
| `default`          | `#171717`       |
| `modern-blue`      | `#2563eb`       |
| `violet-saas`      | `#7c3aed`       |
| `emerald-business` | `#047857`       |
| `neutral-minimal`  | `#262626`       |
| `high-contrast`    | `#000000`       |

Validasi test:

- Semua `ThemePresetId` punya metadata.
- Tidak ada ID duplikat.
- Untuk setiap ID, `app/globals.css` memiliki selector `data-theme-preset="<id>"`, termasuk default (block default boleh kosong).
- Semua preset punya label dan description.

---

## 7. Accent & Contrast

### 7.1. Input Normalization

File: `lib/utils/color.ts`

```ts
export function normalizeHex(value: string): string | null
export function isHexColor(value: string): boolean
```

Aturan:

- Format yang diterima: `#RRGGBB` atau `RRGGBB`.
- Output selalu `#rrggbb` lowercase.
- 3-digit hex, nama warna, `rgb()`, dan `oklch()` tidak diterima di input custom Phase 2.
- Input kosong berarti `accentColor: null` (gunakan accent preset).

### 7.2. Contrast Algorithm

```ts
export function getRelativeLuminance(hex: string): number
export function getContrastRatio(a: string, b: string): number
export function getReadableForeground(hex: string): "#000000" | "#ffffff"
export interface AccentValidationResult {
  valid: boolean
  foreground: "#000000" | "#ffffff"
  errors: string[]
}
export function validateCustomAccent(hex: string): AccentValidationResult
```

Algoritma:

1. Parse HEX ke sRGB.
2. Konversi channel ke linear RGB.
3. Hitung relative luminance WCAG:
   `0.2126 * R + 0.7152 * G + 0.0722 * B`.
4. Hitung contrast ratio `(L1 + 0.05) / (L2 + 0.05)`.
5. Foreground dipilih dari `#000000` atau `#ffffff` yang memberi rasio lebih tinggi.
6. Validasi:
   - Foreground vs accent ≥ 4.5:1 untuk teks tombol.
   - Accent vs background light `#ffffff` ≥ 3:1.
   - Accent vs background dark `#0a0a0a` ≥ 3:1.
7. Jika salah satu gagal, `valid: false` dan `errors` berisi pesan spesifik.

Catatan:

- Background validasi memakai nilai ekstrem light/dark agar aman untuk semua preset, termasuk High Contrast.
- Preset accent tidak melewati validasi runtime; nilainya sudah ditetapkan di CSS.
- Custom accent wajib lolos validasi sebelum `apply()`.

### 7.3. Validation Policy

- `Apply` diblokir jika `validateCustomAccent` gagal.
- Pesan error ditampilkan di `AccentColorPicker` dan `aria-live`.
- Draft tetap boleh dipreview secara visual, tetapi tidak boleh disimpan.
- Jika pengguna memilih preset accent (`accentColor: null`), tidak ada validasi custom.
- `Reset` menghapus custom accent.

### 7.4. CSS Application

Saat custom accent aktif:

```ts
root.style.setProperty("--primary", accent)
root.style.setProperty("--primary-foreground", foreground)
root.style.setProperty("--ring", accent)
root.style.setProperty("--sidebar-primary", accent)
root.style.setProperty("--sidebar-primary-foreground", foreground)
```

Saat custom accent null:

```ts
root.style.removeProperty("--primary")
root.style.removeProperty("--primary-foreground")
root.style.removeProperty("--ring")
root.style.removeProperty("--sidebar-primary")
root.style.removeProperty("--sidebar-primary-foreground")
```

Jangan mengoverride `--accent`; token itu tetap menjadi surface hover shadcn.

---

## 8. Provider & Persistence

### 8.1. Composition

`components/theme/theme-provider.tsx`:

```tsx
<NextThemesProvider
  attribute="class"
  defaultTheme="system"
  enableSystem
  disableTransitionOnChange
  storageKey={THEME_MODE_STORAGE_KEY}
>
  <AppearanceProvider>
    <ThemeHotkey />
    {children}
  </AppearanceProvider>
</NextThemesProvider>
```

`app/layout.tsx` mengimpor dari `@/components/theme`.

### 8.2. Appearance Context

File: `components/theme/appearance-provider.tsx`

```ts
export interface AppearanceContextValue {
  config: AppearanceConfig
  draft: AppearanceConfig
  isDirty: boolean
  setDraft: (patch: Partial<AppearanceConfig>) => void
  updateAppearance: (
    patch: Partial<AppearanceConfig>
  ) => { ok: true } | { ok: false; error: string }
  apply: () => { ok: true } | { ok: false; error: string }
  cancel: () => void
  reset: () => void
}
```

Behavior:

- `config` = konfigurasi tersimpan.
- `draft` = konfigurasi preview.
- `setDraft` menerapkan preview langsung ke DOM.
- `updateAppearance` merge patch ke config aktif, validasi, simpan, apply, dan clear draft. Dipakai shell Phase 3.
- `apply` memvalidasi, menyimpan, dan menjadikan draft sebagai config.
- `cancel` mengembalikan draft ke config dan menerapkan config.
- `reset` mengembalikan draft + config ke default, menerapkan, dan menyimpan.
- `isDirty` membandingkan draft dan config secara shallow/structural.

### 8.3. Apply / Cancel / Reset

| Action     | Draft             | DOM              | Storage |
| ---------- | ----------------- | ---------------- | ------- |
| `setDraft` | Berubah           | Preview langsung | Tidak   |
| `apply`    | Menjadi config    | Config           | Ya      |
| `cancel`   | Kembali ke config | Config           | Tidak   |
| `reset`    | Default           | Default          | Ya      |

### 8.4. localStorage

- Baca saat mount di `useEffect`.
- Validasi versi dan bentuk.
- Fallback default.
- Tulis hanya saat `apply`/`reset`.
- Jangan akses storage saat SSR.
- Tangani `localStorage` yang tidak tersedia (private mode/quota).
- Jangan log data user.

### 8.5. FOUC & SSR

- `next-themes` menangani mode dan script awal.
- Appearance memakai inline script di `<head>` sebelum body.
- Script membaca `APPEARANCE_STORAGE_KEY`, validasi minimal, lalu set:
  - `data-theme-preset`
  - `data-radius`
  - `data-density`
  - `data-surface`
  - custom accent CSS vars jika ada
- Script dibuat oleh `lib/utils/theme-script.ts`.
- `app/layout.tsx` merender script dengan `dangerouslySetInnerHTML`.
- `suppressHydrationWarning` pada `<html>` sudah ada.
- Jangan merender teks yang bergantung pada config sebelum mounted jika berpotensi mismatch.

### 8.6. Pure Resolver

`lib/utils/theme-apply.ts` memisahkan logic murni dari DOM agar mudah diuji:

```ts
export interface ResolvedAppearance {
  dataAttributes: {
    themePreset: ThemePresetId
    radius: RadiusVariant
    density: Density
    surface: SurfaceVariant
  }
  cssVariables: Record<string, string>
}

export function resolveAppearance(config: AppearanceConfig): ResolvedAppearance

export function applyAppearance(config: AppearanceConfig): void
```

`resolveAppearance` tidak menyentuh `document`. `applyAppearance` memakai hasil resolver untuk menulis `dataset` dan inline CSS vars. Test `theme-apply.test.ts` menguji resolver, bukan DOM.

### 8.7. Cross-tab Sync

- `AppearanceProvider` mendengarkan `window.storage`.
- Hanya bereaksi pada `APPEARANCE_STORAGE_KEY`.
- Parse, validasi, update config + draft, apply DOM.
- Jangan menulis ulang storage dari event listener untuk menghindari loop.

### 8.8. Theme Hotkey

- Pindah ke `components/theme/theme-hotkey.tsx`.
- Perilaku tetap: `D` toggle light/dark.
- Abaikan input, textarea, select, contenteditable.
- Abaikan modifier keys.
- Jangan konflik dengan command palette Phase 10.

---

## 9. Component Inventory

### 9.1. Generated shadcn Components

Command:

```bash
bunx shadcn@latest add -y \
  input textarea select checkbox radio-group switch label \
  card badge tabs table skeleton separator avatar scroll-area \
  dialog alert-dialog sheet dropdown-menu popover tooltip
```

Dry-run: 22 files, 21 create, 1 skip (`button.tsx`), dependency `cn` sudah terpasang.

File yang dibuat:

```text
components/ui/input.tsx
components/ui/textarea.tsx
components/ui/select.tsx
components/ui/checkbox.tsx
components/ui/radio-group.tsx
components/ui/switch.tsx
components/ui/label.tsx
components/ui/card.tsx
components/ui/badge.tsx
components/ui/tabs.tsx
components/ui/table.tsx
components/ui/skeleton.tsx
components/ui/separator.tsx
components/ui/avatar.tsx
components/ui/scroll-area.tsx
components/ui/dialog.tsx
components/ui/alert-dialog.tsx
components/ui/sheet.tsx
components/ui/dropdown-menu.tsx
components/ui/popover.tsx
components/ui/tooltip.tsx
```

Aturan:

- Nama export mengikuti hasil CLI. Jangan mengasumsikan API Radix.
- Base UI memakai `render` prop, bukan `asChild`.
- Komponen yang membutuhkan provider (Tooltip) diberi provider di preview.
- Setelah generate, cek `data-slot`; tambahkan jika komponen perlu density styling.

### 9.2. Component Modifications

| File                              | Modifikasi                                                   |
| --------------------------------- | ------------------------------------------------------------ |
| `components/ui/button.tsx`        | `cn` dari `@/lib/utils`; height memakai `--control-height-*` |
| `components/ui/input.tsx`         | Height `--control-height`; soft fill + soft control border   |
| `components/ui/select.tsx`        | Trigger height `--control-height`; soft fill + soft border   |
| `components/ui/card.tsx`          | Padding `--card-padding`; soft border + shadow               |
| `components/ui/table.tsx`         | Cell/head padding `--table-cell-padding`                     |
| `components/ui/badge.tsx`         | Tambah variant `success`, `warning`, `info`                  |
| `components/ui/dialog.tsx`        | Soft border + elevation shadow                               |
| `components/ui/alert-dialog.tsx`  | Soft border + elevation shadow                               |
| `components/ui/dropdown-menu.tsx` | Soft border + elevation shadow                               |
| `components/ui/popover.tsx`       | Soft border + elevation shadow                               |
| `components/ui/select.tsx`        | Soft border + elevation shadow                               |
| `components/ui/sheet.tsx`         | Padding `p-5 sm:p-6`; header/footer tanpa padding ganda      |

Button height mapping:

| Size      | Class                             |
| --------- | --------------------------------- |
| `xs`      | `h-[var(--control-height-xs)]`    |
| `sm`      | `h-[var(--control-height-sm)]`    |
| `default` | `h-[var(--control-height)]`       |
| `lg`      | `h-[var(--control-height-lg)]`    |
| `icon-xs` | `size-[var(--control-height-xs)]` |
| `icon-sm` | `size-[var(--control-height-sm)]` |
| `icon`    | `size-[var(--control-height)]`    |
| `icon-lg` | `size-[var(--control-height-lg)]` |

Badge variants:

```ts
success: "bg-success/10 text-success border-success/20",
warning: "bg-warning/10 text-warning border-warning/20",
info: "bg-info/10 text-info border-info/20",
```

### 9.3. Theme Components

| File                      | Tanggung jawab                              |
| ------------------------- | ------------------------------------------- |
| `theme-provider.tsx`      | Komposisi next-themes + appearance + hotkey |
| `appearance-provider.tsx` | Context, draft, apply/cancel/reset, storage |
| `theme-hotkey.tsx`        | Hotkey `D`                                  |
| `theme-switcher.tsx`      | Dropdown + segmented Light/Dark/System      |
| `theme-customizer.tsx`    | Form customizer + actions                   |
| `preset-selector.tsx`     | Pilih 6 preset                              |
| `accent-color-picker.tsx` | Custom HEX + validasi + reset ke preset     |
| `radius-selector.tsx`     | Pilih 4 radius                              |
| `density-selector.tsx`    | Pilih 3 density                             |
| `theme-preview.tsx`       | Galeri komponen untuk preview               |
| `index.ts`                | Public export                               |

### 9.4. ThemeSwitcher Contract

```ts
interface ThemeSwitcherProps {
  variant?: "dropdown" | "segmented"
  className?: string
}
```

Behavior:

- `dropdown`: DropdownMenu berisi Light, Dark, System; item aktif diberi check.
- `segmented`: Tabs 3 nilai; label icon + teks.
- Menggunakan `useTheme` dari `next-themes`.
- Guard mount untuk menghindari hydration mismatch.
- Accessible name: "Theme".
- `aria-pressed`/selected state sesuai komponen.

### 9.5. ThemeCustomizer Contract

```ts
interface ThemeCustomizerProps {
  className?: string
}
```

Isi:

1. Preset selector.
2. Accent color picker.
3. Radius selector.
4. Density selector.
5. Action bar: Apply, Cancel, Reset.
6. Status message `aria-live="polite"`.

Behavior:

- Apply disabled jika tidak dirty atau validasi gagal.
- Cancel disabled jika tidak dirty.
- Reset disabled jika sudah default.
- Error contrast ditampilkan dekat accent input.
- Memilih preset baru mengosongkan `accentColor` agar accent preset langsung terlihat.
- Tidak ada selector surface/sidebar/typography/chart palette.

### 9.6. Selector Contracts

```ts
interface PresetSelectorProps {
  value: ThemePresetId
  onChange: (value: ThemePresetId) => void
  disabled?: boolean
}

interface AccentColorPickerProps {
  value: string | null
  onChange: (value: string | null) => void
  error?: string
  disabled?: boolean
}

interface RadiusSelectorProps {
  value: RadiusVariant
  onChange: (value: RadiusVariant) => void
  disabled?: boolean
}

interface DensitySelectorProps {
  value: Density
  onChange: (value: Density) => void
  disabled?: boolean
}
```

### 9.7. Accessibility

- Semua input punya label.
- Accent input punya error `aria-describedby` dan `aria-invalid`.
- Action bar memakai button dengan label jelas.
- Status message `aria-live="polite"`.
- ThemeSwitcher punya accessible name.
- Dialog/Sheet/Popover/Tooltip mengikuti perilaku Base UI.
- Focus visible.
- Keyboard operable.
- Preview tidak memakai warna saja untuk status.
- Touch target mengikuti DESIGN.

---

## 10. Preview Page

`app/page.tsx` sementara menjadi Design System Preview.

Isi:

1. Header: nama aplikasi + ThemeSwitcher dropdown.
2. ThemeCustomizer.
3. Galeri:
   - Button semua variant dan size.
   - Input, Textarea, Select, Checkbox, RadioGroup, Switch, Label.
   - Card, Badge (semua variant), Tabs.
   - Table sample.
   - Dialog, AlertDialog, Sheet, DropdownMenu, Popover, Tooltip.
   - Skeleton, Separator, Avatar, ScrollArea.
4. Density preview: Button/Input/Card/Table.
5. Status message/contrast feedback.

Aturan:

- Preview adalah Client Component.
- Tidak ada navigasi aplikasi.
- Tidak ada data layer.
- Phase 3/6 mengganti `app/page.tsx` dengan redirect `/dashboard` setelah route tersebut tersedia.
- Route `/` tidak menjadi bagian produk final.

---

## 11. Testing

### 11.1. Setup

```bash
bun add -d vitest
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
})
```

`package.json`:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

Tidak ada jsdom/RTL di Phase 2.

### 11.2. Test Files

| File                                     | Fokus                                                                 |
| ---------------------------------------- | --------------------------------------------------------------------- |
| `tests/unit/theme/color.test.ts`         | HEX normalization, luminance, contrast, foreground, accent validation |
| `tests/unit/theme/theme-config.test.ts`  | default, preset metadata, ID unik, radius/density mapping             |
| `tests/unit/theme/theme-storage.test.ts` | valid/invalid/corrupt storage, version mismatch, fallback             |
| `tests/unit/theme/theme-apply.test.ts`   | pure resolver data attributes + CSS vars, custom accent reset         |
| `tests/unit/theme/theme-script.test.ts`  | script key, preset/radius/density, accent handling, no secret         |

### 11.3. Minimal Test Cases

- `#ffffff` vs `#000000` = 21:1.
- `#777777` vs `#ffffff` < 4.5.
- `normalizeHex("ABC")` null.
- `normalizeHex("AABBCC")` `#aabbcc`.
- Accent terlalu terang ditolak untuk background light.
- Accent terlalu gelap ditolak untuk background dark.
- `getReadableForeground("#000000")` = `#ffffff`.
- Storage version 2 ditolak.
- Corrupt JSON fallback default.
- Semua preset metadata ada.
- Semua preset CSS selector ada.
- `resolveAppearance` mengembalikan data attributes yang benar.
- Reset menghapus custom accent CSS vars.

### 11.4. Manual Verification

- 6 preset light/dark.
- Custom accent valid dan invalid.
- Radius 4 nilai.
- Density 3 nilai pada Button/Input/Card/Table.
- Apply/Cancel/Reset.
- Reload persistence.
- No FOUC.
- No hydration warning.
- Keyboard navigation.
- Focus visible.
- Light/dark/system.

---

## 12. Implementation Order

1. Tulis spec ini.
2. Tambah Vitest + config + script.
3. Tambah token status/radius/density/surface dan preset CSS di `app/globals.css`.
4. Tambah `lib/types/theme.ts`, `lib/config/theme.ts`, `lib/utils/color.ts`.
5. Tambah `lib/utils/theme-storage.ts`, `theme-apply.ts`, `theme-script.ts`.
6. Generate 21 komponen shadcn.
7. Perbaiki `button.tsx`, `input.tsx`, `select.tsx`, `card.tsx`, `table.tsx`, `badge.tsx`.
8. Tambah `appearance-provider.tsx`, pindahkan `theme-provider.tsx`, `theme-hotkey.tsx`.
9. Tambah `theme-switcher.tsx`, selectors, `theme-customizer.tsx`.
10. Tambah `theme-preview.tsx` dan ganti `app/page.tsx`.
11. Update `app/layout.tsx` dan import `ThemeProvider`.
12. Tambah test logic.
13. Update COMPONENTS/ARCHITECTURE/DESIGN/IMPLEMENTATION_PLAN/README.
14. Jalankan quality gate + manual verification.

---

## 13. Verification & Acceptance

### 13.1. Commands

```bash
bun run lint
bun run typecheck
bun run test
bun run build
```

### 13.2. Acceptance Mapping

| Phase 2 Task            | Bukti                                   |
| ----------------------- | --------------------------------------- |
| Pindahkan ThemeProvider | File baru + import `app/layout.tsx`     |
| Standarkan `cn`         | `button.tsx` memakai `@/lib/utils`      |
| Token status            | `globals.css` + `@theme inline` + Badge |
| Primitive               | 21 file + preview                       |
| ThemeSwitcher           | Dropdown + segmented                    |
| ThemeCustomizer         | 5 kontrol + actions                     |
| Validasi contrast       | `color.ts` + test + UI error            |
| Dokumentasi komponen    | COMPONENTS diperbarui                   |

### 13.3. Acceptance Checklist

- [ ] Light/dark/system konsisten.
- [ ] Token semantik dipakai; tidak ada hardcoded color di theme components.
- [ ] Primitive punya state dan accessibility.
- [ ] Theme preference bertahan setelah reload.
- [ ] Tidak ada hydration mismatch.
- [ ] Tidak ada FOUC.
- [ ] 6 preset berfungsi.
- [ ] Custom accent valid/invalid berfungsi.
- [ ] Radius 4 pilihan berfungsi.
- [ ] Density 3 pilihan berfungsi pada Button/Input/Card/Table.
- [ ] Apply/Cancel/Reset berfungsi.
- [ ] COMPONENTS diperbarui.
- [ ] `bun run lint`, `typecheck`, `test`, `build` lulus.

---

## 14. Documentation Updates

| Dokumen                                        | Perubahan                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| `docs/ARCHITECTURE.md`                         | `AppearanceConfig`/`ThemeConfig`, lokasi file theme, storage key, custom accent rule |
| `docs/DESIGN.md`                               | Status token success/warning/info menjadi Installed; preset matrix link              |
| `docs/COMPONENTS.md`                           | Status 21 komponen menjadi Installed; theme components; API                          |
| `docs/IMPLEMENTATION_PLAN.md`                  | Link spec; status task Phase 2; current snapshot; change log                         |
| `README.md`                                    | Status Phase 2; current limitations                                                  |
| `docs/specifications/phase-2-design-system.md` | Status final                                                                         |

---

## 15. Risks & Trade-offs

| Risiko                                        | Dampak                    | Mitigasi                                                    |
| --------------------------------------------- | ------------------------- | ----------------------------------------------------------- |
| Base UI API berbeda dari Radix                | Komponen tidak kompilasi  | Ikuti hasil CLI, baca tipe Base UI, jangan asumsi `asChild` |
| FOUC appearance                               | Flash warna/radius        | Inline script sebelum paint                                 |
| Custom accent gagal di salah satu mode        | Tombol tidak terbaca      | Validasi kedua background, blokir Apply                     |
| Density override komponen generated           | Update shadcn menimpa     | Dokumentasikan modifikasi di COMPONENTS                     |
| Preset CSS dan metadata drift                 | Preset tidak muncul       | Test selector CSS vs metadata                               |
| `/` preview sementara                         | Route final berubah       | Phase 3/6 ganti redirect setelah `/dashboard` tersedia      |
| Vitest masuk lebih awal                       | Sedikit menambah setup    | Hanya node test, tanpa RTL                                  |
| Surface/sidebar/typography belum ada selector | Fitur theme belum lengkap | Dinyatakan non-goal Phase 2                                 |
| Generated components punya data-slot berbeda  | Density tidak konsisten   | Cek dan tambahkan data-slot saat generate                   |

---

**Status spec:** Implemented — Verified. Phase 2 selesai. Verifikasi: `bun run lint`, `typecheck`, `test`, `build`, Prettier check, browser check light/dark/high-contrast, preset selection, accent valid/invalid, radius/density, apply/cancel/reset, persistence, dan 320/390 overflow check.
