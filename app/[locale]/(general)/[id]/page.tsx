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
  const { getBook, getBookChunks, isReady } = useIndexedDB();
  const [book, setBook] = useState<Book | null>(null);
  const [bookId, setBookId] = useState<string | null>(null);
  const [preview, setPreview] = useState<string>("");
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
      
      // Načíst delší náhled (300 slov)
      try {
        const CHUNK_SIZE = 500;
        let currentChunkIndex: number;
        let positionInChunk: number;
        
        // Pokud je kniha dočtená (readPosition je index, takže >= totalWords - 1)
        if (loadedBook.readPosition >= loadedBook.totalWords - 1) {
          currentChunkIndex = 0;
          positionInChunk = 0;
        } else {
          // Jinak zobraz aktuálně rozečtený chunk
          currentChunkIndex = Math.floor(loadedBook.readPosition / CHUNK_SIZE);
          positionInChunk = loadedBook.readPosition % CHUNK_SIZE;
        }
        
        const chunks = await getBookChunks(bookId, currentChunkIndex, currentChunkIndex);
        
        if (chunks.length > 0 && chunks[0].words.length > 0) {
          const previewWords = chunks[0].words.slice(positionInChunk, positionInChunk + 300);
          setPreview(previewWords.join(' '));
        }
      } catch (error) {
        console.error('Error loading preview:', error);
      }
    };

    loadBook();
  }, [isReady, bookId, getBook, getBookChunks]);

  if (!book) {
    return null;
  }

  const progressPercent = book.readPosition >= book.totalWords - 1
    ? 100 
    : Math.round(((book.readPosition + 1) / book.totalWords) * 100);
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
  );
}
