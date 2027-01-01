"use client"

import { LibraryTextList } from "@/components/library-text-list"

import { LibraryPageTitleDialog } from "./library-page-title-dialog"

type LibraryPageContentProps = Record<string, never>

export function LibraryPageContent({}: LibraryPageContentProps) {
  return (
    <div className="space-y-4">
      <LibraryPageTitleDialog />

      <LibraryTextList />
    </div>
  )
}
