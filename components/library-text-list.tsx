"use client";

import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type LocalTextRecord = {
  id: string;
  title: string;
  wordCount: number;
  progressPercent: number;
};

type LibraryTextListProps = {
  records: LocalTextRecord[];
  onDelete: (id: string) => void;
};

export function LibraryTextList({ records, onDelete }: LibraryTextListProps) {
  const router = useRouter();
  const t = useTranslations("LibraryTextList");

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
          onClick={() => router.push(`/${record.id}/read`)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              router.push(`/${record.id}/read`);
            }
          }}
          className="relative cursor-pointer rounded-2xl border border-foreground/15 bg-background/50 p-4 pr-14 transition hover:bg-background/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <h2 className="text-lg font-medium tracking-tight">{record.title}</h2>
          <div className="mt-2 flex flex-wrap gap-4 text-sm text-foreground/80">
            <span>
              {t("words")}: {record.wordCount}
            </span>
            <span>
              {t("progress")}: {record.progressPercent}%
            </span>
          </div>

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
                    onDelete(record.id);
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
