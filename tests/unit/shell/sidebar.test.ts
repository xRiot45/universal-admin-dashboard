import { beforeEach, describe, expect, it } from "vitest"

import { useSidebarStore } from "@/stores/sidebar.store"
import {
  getSidebarContentOffset,
  getToggledSidebarVariant,
} from "@/lib/utils/sidebar"

describe("sidebar variant helpers", () => {
  it("toggles expanded and collapsed", () => {
    expect(getToggledSidebarVariant("expanded")).toBe("collapsed")
    expect(getToggledSidebarVariant("collapsed")).toBe("expanded")
  })

  it("returns compact modes to expanded", () => {
    expect(getToggledSidebarVariant("icon-only")).toBe("expanded")
    expect(getToggledSidebarVariant("floating")).toBe("expanded")
  })

  it("maps each variant to a desktop content offset", () => {
    expect(getSidebarContentOffset("expanded")).toBe("lg:pl-64")
    expect(getSidebarContentOffset("collapsed")).toBe("lg:pl-[4.5rem]")
    expect(getSidebarContentOffset("icon-only")).toBe("lg:pl-16")
    expect(getSidebarContentOffset("floating")).toBe(
      "lg:pl-[calc(16rem+1.5rem)]"
    )
  })
})

describe("sidebar store", () => {
  beforeEach(() => {
    useSidebarStore.setState({ mobileOpen: false })
  })

  it("tracks the mobile drawer", () => {
    useSidebarStore.getState().toggleMobile()
    expect(useSidebarStore.getState().mobileOpen).toBe(true)

    useSidebarStore.getState().setMobileOpen(false)
    expect(useSidebarStore.getState().mobileOpen).toBe(false)
  })
})
