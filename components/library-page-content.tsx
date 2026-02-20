"use client";

import { useEffect, useState } from "react";
import {
  LibraryTextList,
  type LocalTextRecord,
} from "@/components/library-text-list";
import { LibraryPageTitleDialog } from "./library-page-title-dialog";

type LibraryPageContentProps = {
  data: LocalTextRecord[];
};

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function LibraryPageContent({
  data,
}: LibraryPageContentProps) {
  const [records, setRecords] = useState<LocalTextRecord[]>(data);

  useEffect(() => {
    setRecords(data);
  }, [data]);

  function handleDelete(id: string) {
    setRecords((current) => current.filter((record) => record.id !== id));
  }

  function handleCreate(payload: { title: string; content: string }) {
    const newRecord: LocalTextRecord = {
      id: crypto.randomUUID(),
      title: payload.title,
      wordCount: countWords(payload.content),
      progressPercent: 0,
    };

    setRecords((current) => [newRecord, ...current]);
  }

  return (
    <div className="space-y-4">
      <LibraryPageTitleDialog onCreate={handleCreate} />

      <LibraryTextList
        records={records}
        onDelete={handleDelete}
      />
    </div>
  );
}
