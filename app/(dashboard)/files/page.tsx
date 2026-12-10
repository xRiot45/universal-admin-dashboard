import type { Metadata } from "next"

import { FileManager } from "@/features/files"

export const metadata: Metadata = {
  title: "Files | Universal Admin Dashboard",
}

export default function FilesPage() {
  return <FileManager />
}
