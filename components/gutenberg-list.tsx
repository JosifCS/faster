"use client"

import { useEffect, useState } from "react"
import { Add01Icon, CheckmarkBadge01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useLocale, useTranslations } from "next-intl"

import type { GutenbergBook } from "@/lib/gutenberg"
import { Button } from "@/components/ui/button"
import { useIndexedDB } from "@/components/hooks"

type GutenbergListProps = {
  books: GutenbergBook[]
}

export function GutenbergList({ books }: GutenbergListProps) {
  const t = useTranslations("Gutenberg")
  const locale = useLocale()
  const { saveBook, getAllBooks, isReady } = useIndexedDB()
  const [libraryNames, setLibraryNames] = useState<Set<string> | null>(null)
  const [pendingId, setPendingId] = useState<number | null>(null)
  const [failedId, setFailedId] = useState<number | null>(null)

  useEffect(() => {
    if (!isReady) return

    getAllBooks()
      .then((records) =>
        setLibraryNames(new Set(records.map((record) => record.name)))
      )
      .catch((error) => console.error("Error loading library:", error))
  }, [isReady, getAllBooks])

  async function handleAdd(book: GutenbergBook) {
    setPendingId(book.id)
    setFailedId(null)
    try {
      const response = await fetch(`/api/gutenberg/book?id=${book.id}`)
      if (!response.ok) {
        throw new Error(`Download failed with status ${response.status}`)
      }
      const content = await response.text()
      await saveBook({ name: book.title, content })
      setLibraryNames((prev) => new Set(prev ?? []).add(book.title))
    } catch (error) {
      console.error(`Error adding book ${book.id}:`, error)
      setFailedId(book.id)
    } finally {
      setPendingId(null)
    }
  }

  const downloadsFormatter = new Intl.NumberFormat(locale)

  return (
    <ol className="space-y-3">
      {books.map((book, index) => {
        const isAdded = libraryNames?.has(book.title) ?? false
        const isPending = pendingId === book.id
        return (
          <li
            key={book.id}
            className="flex items-center gap-4 rounded-2xl border border-foreground/15 bg-background/50 p-4"
          >
            <span className="w-8 shrink-0 text-right text-sm text-foreground/50">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base font-medium tracking-tight">
                {book.title}
              </h2>
              <p className="truncate text-sm text-foreground/60">
                {book.author ? `${book.author} · ` : ""}
                {t("downloads", {
                  count: downloadsFormatter.format(book.downloads),
                })}
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <Button
                variant={isAdded ? "outline" : "default"}
                disabled={
                  isAdded || isPending || !isReady || libraryNames === null
                }
                onClick={() => handleAdd(book)}
              >
                <span className="inline-flex items-center gap-2">
                  <HugeiconsIcon
                    icon={isAdded ? CheckmarkBadge01Icon : Add01Icon}
                    strokeWidth={2.5}
                  />
                  {isAdded ? t("added") : isPending ? t("adding") : t("add")}
                </span>
              </Button>
              {failedId === book.id && (
                <span className="text-xs text-destructive">{t("error")}</span>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
