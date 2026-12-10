import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme"
import { Toaster } from "@/components/ui/sonner"
import { AuthProvider } from "@/features/auth/providers/auth-provider"
import { buildAppearanceInitScript } from "@/lib/utils/theme-script"
import { cn } from "@/lib/utils"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

const appearanceInitScript = buildAppearanceInitScript()

export const metadata: Metadata = {
  title: "Universal Admin Dashboard",
  description:
    "A compact, responsive admin shell with a customizable theme system.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: appearanceInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <Toaster position="bottom-right" closeButton />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
