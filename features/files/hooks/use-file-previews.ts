"use client"

import * as React from "react"

import type { FilePreviewKind } from "../types/file.types"

export interface FilePreview {
  kind: FilePreviewKind
  url?: string
  text?: string
}

export function useFilePreviews() {
  const [previews, setPreviews] = React.useState<Record<string, FilePreview>>(
    {}
  )
  const urlsRef = React.useRef(new Set<string>())

  const addPreview = React.useCallback(
    async (fileId: string, file: File, kind: FilePreviewKind) => {
      if (kind === "image" || kind === "pdf") {
        const url = URL.createObjectURL(file)
        urlsRef.current.add(url)
        setPreviews((current) => ({ ...current, [fileId]: { kind, url } }))
        return
      }

      if (kind === "text") {
        const text = (await file.text()).slice(0, 5000)
        setPreviews((current) => ({ ...current, [fileId]: { kind, text } }))
        return
      }

      setPreviews((current) => ({ ...current, [fileId]: { kind } }))
    },
    []
  )

  const removePreview = React.useCallback((fileId: string) => {
    setPreviews((current) => {
      const next = { ...current }
      const preview = next[fileId]

      if (preview?.url) {
        URL.revokeObjectURL(preview.url)
        urlsRef.current.delete(preview.url)
      }

      delete next[fileId]
      return next
    })
  }, [])

  React.useEffect(() => {
    const urls = urlsRef.current

    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url)
      }
      urls.clear()
    }
  }, [])

  return { previews, addPreview, removePreview }
}
