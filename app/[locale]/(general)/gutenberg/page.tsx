import { getTranslations } from "next-intl/server"

import { fetchTopBooks, type GutenbergBook } from "@/lib/gutenberg"
import { GutenbergList } from "@/components/gutenberg-list"
import { PageTitle } from "@/components/page-title"

// The popularity list is fetched from Gutenberg at request time (and cached
// for a day), so this page must never be prerendered at build time.
export const dynamic = "force-dynamic"

type LocalePageProps = {
  params: Promise<{ locale: string }>
}

export default async function GutenbergPage({ params }: LocalePageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Gutenberg" })

  let books: GutenbergBook[] = []
  let loadFailed = false
  try {
    books = await fetchTopBooks()
  } catch (error) {
    console.error("Failed to load Gutenberg top books:", error)
    loadFailed = true
  }

  return (
    <section className="w-full space-y-6 pt-16 md:pt-24">
      <PageTitle title={t("title")} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <p className="text-foreground/60">
          {t("subtitle")}{" "}
          <a
            href="https://www.gutenberg.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-2"
          >
            Project Gutenberg
          </a>
        </p>
        <div className="flex items-center gap-4">
          <a
            href="https://www.gutenberg.org/browse/scores/top"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-2"
          >
            {t("popular")}
          </a>
          <a
            href="https://www.gutenberg.org/ebooks/categories"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-2"
          >
            {t("categories")}
          </a>
        </div>
      </div>
      {loadFailed ? (
        <div className="rounded-2xl border border-foreground/15 bg-background/40 p-6 text-sm text-foreground/80">
          {t("loadError")}
        </div>
      ) : (
        <GutenbergList books={books} />
      )}
    </section>
  )
}
