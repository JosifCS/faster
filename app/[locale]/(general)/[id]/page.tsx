"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { notFound, useRouter } from "next/navigation";

import { PageTitle } from "@/components/page-title";
import { Button } from "@/components/ui/button";
import { useIndexedDB, type Book } from "@/components/hooks";

type DetailPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default function DetailPage({ params }: DetailPageProps) {
  const t = useTranslations("ReadDetailPage");
  const { getBook, isReady } = useIndexedDB();
  const [book, setBook] = useState<Book | null>(null);
  const [bookId, setBookId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const { id } = await params;
      setBookId(id);
    })();
  }, [params]);

  useEffect(() => {
    if (!isReady || !bookId) return;

    const loadBook = async () => {
      const loadedBook = await getBook(bookId);
      if (!loadedBook) {
        notFound();
        return;
      }
      setBook(loadedBook);
    };

    loadBook();
  }, [isReady, bookId, getBook]);

  if (!book) {
    return null;
  }

  const progressPercent = Math.round((book.readPosition / book.totalWords) * 100);
  const ctaLabel =
    progressPercent >= 100
      ? t("cta.reread")
      : progressPercent > 0
        ? t("cta.continue")
        : t("cta.start");

  return (
    <section className="space-y-6 pt-16 md:pt-24 w-full">
      <PageTitle title={book.name}>
        <Button asChild>
          <Link href={`/${book.id}/read`}>{ctaLabel}</Link>
        </Button>
      </PageTitle>

      <p className="text-sm text-foreground/80">
        {t("progress")}: {progressPercent}%
      </p>
    </section>
  );
}
