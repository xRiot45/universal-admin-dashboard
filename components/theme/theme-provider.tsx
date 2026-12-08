"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"

import { THEME_MODE_STORAGE_KEY } from "@/lib/config/theme"

import { AppearanceProvider } from "./appearance-provider"
import { ThemeHotkey } from "./theme-hotkey"

function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey={THEME_MODE_STORAGE_KEY}
      {...props}
    >
      <AppearanceProvider>
        <ThemeHotkey />
        {children}
      </AppearanceProvider>
    </NextThemesProvider>
  )
}

export { ThemeProvider }
