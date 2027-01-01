"use client"

import { useEffect, useState } from "react"
import { notFound } from "next/navigation"
import { useTranslations } from "next-intl"

import { Link } from "@/i18n/navigation"
import {
  calculateProgress,
  getPreviewStartPosition,
  PREVIEW,
} from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useIndexedDB, type Book } from "@/components/hooks"
import { PageTitle } from "@/components/page-title"

type DetailPageProps = {
  params: Promise<{ locale: string; id: string }>
}

export default function DetailPage({ params }: DetailPageProps) {
  const t = useTranslations("ReadDetailPage")
  const { getBook, getBookChunks, isReady } = useIndexedDB()
  const [book, setBook] = useState<Book | null>(null)
  const [bookId, setBookId] = useState<string | null>(null)
  const [preview, setPreview] = useState<string>("")

  useEffect(() => {
    ;(async () => {
      const { id } = await params
      setBookId(id)
    })()
  }, [params])

  useEffect(() => {
    if (!isReady || !bookId) return

    const loadBook = async () => {
      const loadedBook = await getBook(bookId)
      if (!loadedBook) {
        notFound()
        return
      }
      setBook(loadedBook)

      // Načíst delší náhled
      try {
        const { chunkIndex, positionInChunk } =
          getPreviewStartPosition(loadedBook)

        const chunks = await getBookChunks(bookId, chunkIndex, chunkIndex)

        if (chunks.length > 0 && chunks[0].words.length > 0) {
          const previewWords = chunks[0].words.slice(
            positionInChunk,
            positionInChunk + PREVIEW.LONG
          )
          setPreview(previewWords.join(" "))
        }
      } catch (error) {
        console.error("Error loading preview:", error)
      }
    }

    loadBook()
  }, [isReady, bookId, getBook, getBookChunks])

  if (!book) {
    return null
  }

  const progressPercent = calculateProgress(book)
  const ctaLabel =
    progressPercent >= 100
      ? t("cta.reread")
      : progressPercent > 0
        ? t("cta.continue")
        : t("cta.start")

  return (
    <section className="space-y-6 pt-16 md:pt-24 w-full">
      <PageTitle title={book.name}>
        <Button render={<Link href={`/${book.id}/read`} />}>{ctaLabel}</Button>
      </PageTitle>

      <div className="space-y-4">
        <p className="text-sm text-foreground/80">
          {t("progress")}: {progressPercent}%
        </p>

        {preview && (
          <div className="rounded-2xl border border-foreground/15 bg-background/40 p-6">
            <p className="text-base text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {preview}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
