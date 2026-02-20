"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PageTitle } from "@/components/page-title";
import { Add01Icon } from "@hugeicons/core-free-icons";

type LibraryPageTitleDialogProps = {
  onCreate: (payload: { title: string; content: string }) => void;
};

export function LibraryPageTitleDialog({
  onCreate,
}: LibraryPageTitleDialogProps) {
  const t = useTranslations("LibraryPageTitleDialog");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");

  function handleCreate() {
    const title = newTitle.trim();
    const content = newContent.trim();
    if (!title || !content) return;

    onCreate({ title, content });
    setIsDialogOpen(false);
    setNewTitle("");
    setNewContent("");
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <PageTitle title={t("title")}>
        <DialogTrigger asChild>
          <Button>
            <span className="inline-flex items-center gap-2">
              <HugeiconsIcon icon={Add01Icon} strokeWidth={3} />
              {t("add")}
            </span>
          </Button>
        </DialogTrigger>
      </PageTitle>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("dialogTitle")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <label className="block space-y-2">
            <span className="text-sm text-foreground/80">
              {t("dialogName")}
            </span>
            <input
              value={newTitle}
              onChange={(event) => setNewTitle(event.target.value)}
              className="w-full rounded-xl border border-foreground/20 bg-background/70 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm text-foreground/80">
              {t("dialogContent")}
            </span>
            <textarea
              value={newContent}
              onChange={(event) => setNewContent(event.target.value)}
              rows={6}
              className="w-full rounded-xl border border-foreground/20 bg-background/70 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </label>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("dialogCancel")}</Button>
          </DialogClose>
          <Button
            onClick={handleCreate}
            disabled={!newTitle.trim() || !newContent.trim()}
          >
            {t("dialogSave")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
