"use client"

import { useEffect, useState } from "react"
import {
	LibraryTextList,
	type LocalTextRecord,
} from "@/components/library-text-list"
import { LibraryPageTitleDialog } from "./library-page-title-dialog"

type LibraryPageContentProps = {
	data: LocalTextRecord[]
}

function countWords(text: string): number {
	return text.trim().split(/\s+/).filter(Boolean).length
}

export function LibraryPageContent({ data }: LibraryPageContentProps) {
	return (
		<div className="space-y-4">
			<LibraryPageTitleDialog />

			<LibraryTextList records={[]} onDelete={() => {}} />
		</div>
	)
}
