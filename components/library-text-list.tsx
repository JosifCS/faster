"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useIndexedDB, type Book } from "@/components/hooks";

type BookWithPreview = Book & { preview?: string };

type LibraryTextListProps = Record<string, never>;

export function LibraryTextList({}: LibraryTextListProps) {
  const router = useRouter();
  const t = useTranslations("LibraryTextList");
  const { getAllBooks, deleteBook, getBookChunk, isReady } = useIndexedDB();
  const [records, setRecords] = useState<BookWithPreview[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isReady) return;

    const loadBooks = async () => {
      try {
        setIsLoading(true);
        const books = await getAllBooks();
        
        // Načíst náhled pro každou knihu
        const booksWithPreviews = await Promise.all(
          books.map(async (book) => {
            try {
              const CHUNK_SIZE = 500;
              let currentChunkIndex: number;
              let positionInChunk: number;
              
              // Pokud je kniha dočtená (readPosition je index, takže >= totalWords - 1)
              if (book.readPosition >= book.totalWords - 1) {
                currentChunkIndex = 0;
                positionInChunk = 0;
              } else {
                // Jinak zobraz aktuálně rozečtený chunk
                currentChunkIndex = Math.floor(book.readPosition / CHUNK_SIZE);
                positionInChunk = book.readPosition % CHUNK_SIZE;
              }
              
              const chunk = await getBookChunk(book.id, currentChunkIndex);
              
              if (chunk && chunk.words.length > 0) {
                const previewWords = chunk.words.slice(positionInChunk, positionInChunk + 50);
                return { ...book, preview: previewWords.join(' ') };
              }
            } catch (error) {
              console.error(`Error loading preview for book ${book.id}:`, error);
            }
            return book;
          })
        );
        
        setRecords(booksWithPreviews);
      } catch (error) {
        console.error("Error loading books:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadBooks();
  }, [isReady, getAllBooks, getBookChunk]);

  const handleDelete = async (id: string) => {
    try {
      await deleteBook(id);
      setRecords((prev) => prev.filter((record) => record.id !== id));
    } catch (error) {
      console.error("Error deleting book:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-foreground/15 bg-background/40 p-6 text-sm text-foreground/80">
        {t("empty")}
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="rounded-2xl border border-foreground/15 bg-background/40 p-6 text-sm text-foreground/80">
        {t("empty")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {records.map((record) => (
        <article
          key={record.id}
          role="button"
          tabIndex={0}
          onClick={() => router.push(`/${record.id}`)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              router.push(`/${record.id}`);
            }
          }}
          className="relative cursor-pointer rounded-2xl border border-foreground/15 bg-background/50 p-4 pr-14 transition hover:bg-background/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <h2 className="text-lg font-medium tracking-tight">{record.name}</h2>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-foreground/80">
            <span>
              {t("words")}: {record.totalWords}
            </span>
            <span>
              {t("progress")}: {record.readPosition >= record.totalWords - 1 ? 100 : Math.round(((record.readPosition + 1) / record.totalWords) * 100)}%
            </span>
          </div>
          {record.preview && (
            <p className="mt-3 text-sm text-foreground/60 line-clamp-3">
              {record.preview}
            </p>
          )}

          <div className="absolute top-3 right-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label={t("delete")}
                  className="rounded-md px-2 py-1 text-lg leading-none text-foreground/80 hover:bg-muted"
                  onClick={(event) => event.stopPropagation()}
                >
                  ⋯
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                onClick={(event) => event.stopPropagation()}
                className="w-36"
              >
                <DropdownMenuItem
                  variant="destructive"
                  onClick={(event) => {
                    event.stopPropagation();
                    handleDelete(record.id);
                  }}
                >
                  {t("delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </article>
      ))}
    </div>
  );
}
