import type {
  FileCategory,
  FileItem,
  FilePreviewKind,
} from "@/features/files/types/file.types"

import { fixtureId, fixtureTimestamp } from "./shared"

interface FileSeed {
  name: string
  folderId: string | null
  category: FileCategory
  mimeType: string
  size: number
  previewKind: FilePreviewKind
  previewText?: string
}

const SEEDS: FileSeed[] = [
  {
    name: "Q4-vendor-contract.pdf",
    folderId: "contracts",
    category: "document",
    mimeType: "application/pdf",
    size: 1_248_000,
    previewKind: "pdf",
  },
  {
    name: "Master-services-agreement.pdf",
    folderId: "contracts",
    category: "document",
    mimeType: "application/pdf",
    size: 894_000,
    previewKind: "pdf",
  },
  {
    name: "Security-policy.md",
    folderId: "policies",
    category: "document",
    mimeType: "text/markdown",
    size: 14_200,
    previewKind: "text",
    previewText:
      "# Security policy\n\n- Use unique passwords.\n- Review workspace access quarterly.\n- Report incidents to the support team.\n",
  },
  {
    name: "Access-review-checklist.csv",
    folderId: "policies",
    category: "spreadsheet",
    mimeType: "text/csv",
    size: 8_400,
    previewKind: "text",
    previewText:
      "owner,role,last_review\nAlex Super Admin,super_admin,2026-11-28\nAdam Admin,admin,2026-12-01\n",
  },
  {
    name: "Invoice-2026-0008.pdf",
    folderId: "invoices",
    category: "document",
    mimeType: "application/pdf",
    size: 320_000,
    previewKind: "pdf",
  },
  {
    name: "Invoice-2026-0007.pdf",
    folderId: "invoices",
    category: "document",
    mimeType: "application/pdf",
    size: 318_000,
    previewKind: "pdf",
  },
  {
    name: "November-statement.csv",
    folderId: "statements",
    category: "spreadsheet",
    mimeType: "text/csv",
    size: 21_600,
    previewKind: "text",
    previewText:
      "date,description,amount\n2026-11-01,Plan subscription,99.00\n2026-11-04,Additional seats,40.00\n",
  },
  {
    name: "Workspace-summary.txt",
    folderId: null,
    category: "document",
    mimeType: "text/plain",
    size: 3_100,
    previewKind: "text",
    previewText:
      "Workspace summary\n\n50 users\n6 roles\n6 dashboard presets\n12 support tickets in the demo queue\n",
  },
  {
    name: "Team-offsite.png",
    folderId: "images",
    category: "image",
    mimeType: "image/png",
    size: 2_410_000,
    previewKind: "image",
  },
  {
    name: "Product-overview.png",
    folderId: "images",
    category: "image",
    mimeType: "image/png",
    size: 1_742_000,
    previewKind: "image",
  },
  {
    name: "Brand-mark.svg",
    folderId: "images",
    category: "image",
    mimeType: "image/svg+xml",
    size: 12_800,
    previewKind: "none",
  },
  {
    name: "Employee-handbook.pdf",
    folderId: "documents",
    category: "document",
    mimeType: "application/pdf",
    size: 2_204_000,
    previewKind: "pdf",
  },
  {
    name: "Onboarding-checklist.md",
    folderId: "documents",
    category: "document",
    mimeType: "text/markdown",
    size: 9_800,
    previewKind: "text",
    previewText:
      "# Onboarding checklist\n\n- Create the user record.\n- Assign a role.\n- Review workspace settings.\n",
  },
  {
    name: "Expense-policy.pdf",
    folderId: "policies",
    category: "document",
    mimeType: "application/pdf",
    size: 640_000,
    previewKind: "pdf",
  },
  {
    name: "Support-sla.txt",
    folderId: null,
    category: "document",
    mimeType: "text/plain",
    size: 5_200,
    previewKind: "text",
    previewText:
      "Support SLA\n\nNormal priority: first reply within one business day.\nHigh priority: first reply within four hours.\nUrgent: first reply within one hour.\n",
  },
  {
    name: "Plan-comparison.csv",
    folderId: "finance",
    category: "spreadsheet",
    mimeType: "text/csv",
    size: 4_600,
    previewKind: "text",
    previewText:
      "plan,monthly,yearly\nStarter,29,290\nGrowth,99,990\nScale,299,2990\n",
  },
  {
    name: "Archive-2025.zip",
    folderId: null,
    category: "archive",
    mimeType: "application/zip",
    size: 3_200_000,
    previewKind: "none",
  },
  {
    name: "Audit-notes.txt",
    folderId: "documents",
    category: "document",
    mimeType: "text/plain",
    size: 7_400,
    previewKind: "text",
    previewText:
      "Audit notes\n\nAll workspace changes are recorded in the audit log.\nFile metadata and support tickets are mock data.\n",
  },
]

export function createFilesFixture(): FileItem[] {
  return SEEDS.map((seed, index) => ({
    ...seed,
    id: fixtureId("file", index + 1),
    ownerId: fixtureId("usr", (index % 8) + 1),
    createdAt: fixtureTimestamp(-(index + 1) * 720),
    updatedAt: fixtureTimestamp(-(index + 1) * 720 + 120),
  }))
}
