"use client"

import { useRef, useState } from "react"
import {
  Add01Icon,
  ArrowDown01Icon,
  Books01Icon,
  File01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useTranslations } from "next-intl"

import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useIndexedDB } from "@/components/hooks"
import { PageTitle } from "@/components/page-title"

type LibraryPageTitleDialogProps = {}

export function LibraryPageTitleDialog({}: LibraryPageTitleDialogProps) {
  const t = useTranslations("LibraryPageTitleDialog")
  const { saveBook, isReady } = useIndexedDB()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newTitle, setNewTitle] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function handleCreate() {
    const title = newTitle.trim()
    if (!title || !selectedFile) return

    setIsLoading(true)
    try {
      const content = await selectedFile.text()
      await saveBook({ name: title, content })

      setIsDialogOpen(false)
      setNewTitle("")
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    } catch (error) {
      console.error("Error saving book:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <PageTitle title={t("title")}>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button />}>
            <span className="inline-flex items-center gap-2">
              <HugeiconsIcon icon={Add01Icon} strokeWidth={3} />
              {t("add")}
              <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2.5} />
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>
              <HugeiconsIcon icon={File01Icon} strokeWidth={2.5} />
              {t("localFile")}
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/gutenberg" />}>
              <HugeiconsIcon icon={Books01Icon} strokeWidth={2.5} />
              {t("gutenberg")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt"
              onChange={(event) =>
                setSelectedFile(event.target.files?.[0] || null)
              }
              className="w-full rounded-xl border border-foreground/20 bg-background/70 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 file:mr-2 file:rounded-md file:border-0 file:bg-primary/10 file:px-2 file:py-1 file:text-xs file:font-medium file:text-primary cursor-pointer"
            />
            {selectedFile && (
              <p className="text-xs text-foreground/60">
                {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
              </p>
            )}
          </label>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            {t("dialogCancel")}
          </DialogClose>
          <Button
            onClick={handleCreate}
            disabled={
              !newTitle.trim() || !selectedFile || isLoading || !isReady
            }
          >
            {isLoading ? t("dialogLoading") : t("dialogSave")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
