"use client"

import { useEffect, useState } from "react"
import { notFound } from "next/navigation"
import { useTranslations } from "next-intl"

import { useIndexedDB, type Book } from "@/components/hooks"
import { Player } from "@/components/player"

type ReadPageProps = {
  params: Promise<{ locale: string; id: string }>
}

export default function Page({ params }: ReadPageProps) {
  const t = useTranslations("ReadPage")
  const { getBook, isReady } = useIndexedDB()
  const [book, setBook] = useState<Book | null>(null)
  const [bookId, setBookId] = useState<string | null>(null)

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
    }

    loadBook()
  }, [isReady, bookId, getBook])

  if (!isReady || !book) {
    return null
  }

  return (
    <div className="static-bg min-h-screen">
      <main className="min-h-screen mx-auto max-w-5xl px-6 py-24 flex flex-col">
        <section className="space-y-6 w-full self-center">
          <Player
            backUrl={`/${book.id}`}
            totalWords={book.totalWords}
            bookId={book.id}
          />
        </section>
      </main>
    </div>
  )
}
