import type { Metadata } from "next"

import { DesignSystemPreview } from "@/components/theme"

export const metadata: Metadata = {
  title: "Design System | Universal Admin Dashboard",
  description:
    "Primitives, theme presets, accent contrast, radius, and density for the Universal Admin Dashboard.",
}

export default function DesignSystemPage() {
  return <DesignSystemPreview />
}
