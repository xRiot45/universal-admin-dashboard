import type { Metadata } from "next"

import { ModulePlaceholder } from "@/components/layout/module-placeholder"

export const metadata: Metadata = {
  title: "Files | Universal Admin Dashboard",
}

export default function FilesPage() {
  return <ModulePlaceholder moduleId="files" />
}
