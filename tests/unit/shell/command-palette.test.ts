import { beforeEach, describe, expect, it } from "vitest"

import { useCommandPaletteStore } from "@/stores/command-palette.store"

describe("command palette store", () => {
  beforeEach(() => {
    useCommandPaletteStore.setState({ open: false })
  })

  it("opens and closes the palette", () => {
    useCommandPaletteStore.getState().toggle()
    expect(useCommandPaletteStore.getState().open).toBe(true)

    useCommandPaletteStore.getState().setOpen(false)
    expect(useCommandPaletteStore.getState().open).toBe(false)
  })
})
