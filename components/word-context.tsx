"use client"

import { useEffect, useState } from "react"

interface WordContextProps {
	index: number
	totalWords: number
	speed: number
	onChunkRequest: (startIndex: number, count: number) => Promise<string[]>
	currentChunk?: string[]
	nextChunk?: string[]
	currentChunkStartIndex?: number
}

export function WordContext({
	index,
	totalWords,
	speed,
	onChunkRequest,
	currentChunk,
	nextChunk,
	currentChunkStartIndex,
}: WordContextProps) {
	const [contextWords, setContextWords] = useState<string[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		const loadContext = async () => {
			setLoading(true)
			const contextRange = 50
			const startIdx = Math.max(0, index - contextRange)
			const endIdx = Math.min(totalWords - 1, index + contextRange)
			const count = endIdx - startIdx + 1

			// Pokud máme načtené chunky z Player, použijeme je
			if (currentChunk && currentChunkStartIndex !== undefined) {
				const currentChunkEndIndex =
					currentChunkStartIndex + currentChunk.length - 1
				const nextChunkStartIndex = currentChunkEndIndex + 1
				const nextChunkEndIndex = nextChunk
					? nextChunkStartIndex + nextChunk.length - 1
					: nextChunkStartIndex

				// Zkontrolujeme, zda požadovaný rozsah spadá do načtených chunks
				if (
					startIdx >= currentChunkStartIndex &&
					endIdx <= nextChunkEndIndex
				) {
					// Vezměme data z načtených chunks
					const words: string[] = []
					for (let i = startIdx; i <= endIdx; i++) {
						if (
							i >= currentChunkStartIndex &&
							i <= currentChunkEndIndex
						) {
							words.push(
								currentChunk[i - currentChunkStartIndex] || "",
							)
						} else if (nextChunk && i >= nextChunkStartIndex) {
							words.push(nextChunk[i - nextChunkStartIndex] || "")
						}
					}
					setContextWords(words)
					setLoading(false)
					return
				}
			}

			// Jinak načteme data pomocí onChunkRequest
			try {
				const words = await onChunkRequest(startIdx, count)
				setContextWords(words)
			} catch (error) {
				console.error("Failed to load context words:", error)
			} finally {
				setLoading(false)
			}
		}

		loadContext()
	}, [
		index,
		totalWords,
		onChunkRequest,
		currentChunk,
		nextChunk,
		currentChunkStartIndex,
	])

	const displayText = buildContextDisplay(
		contextWords,
		index,
		Math.max(0, index - 50),
	)

	return (
		<div className="space-y-2">
			{loading ? (
				<div className="text-sm text-gray-300">Načítání...</div>
			) : (
				displayText
			)}
			<div className="text-sm font-semibold text-gray-300 whitespace-nowrap flex items-center justify-between">
				<span>
					{index + 1} / {totalWords}
				</span>
				<span>Slov za minutu: {speed}</span>
			</div>
		</div>
	)
}

function buildContextDisplay(
	words: string[],
	currentIndex: number,
	startIndex: number,
) {
	if (words.length === 0) return <></>

	const relativeIndex = currentIndex - startIndex
	const contextRange = 30

	const beforeStart = Math.max(0, relativeIndex - contextRange)
	const afterEnd = Math.min(words.length, relativeIndex + contextRange + 1)

	const before = words.slice(beforeStart, relativeIndex)
	const current = words[relativeIndex] || ""
	const after = words.slice(relativeIndex + 1, afterEnd)

	return (
		<div className="text-sm text-gray-300 flex items-center justify-center gap-2 overflow-hidden">
			<div
				className="flex-1 truncate overflow-hidden min-w-0 text-right"
				style={{ direction: "rtl" }}
			>
				{before.map((word, i) => (
					<span key={`before-${i}`}>{word} </span>
				))}
			</div>
			<span className="text-red-600 font-semibold whitespace-nowrap flex-shrink-0 ">
				{current}
			</span>
			<div className="flex-1 truncate overflow-hidden min-w-0">
				{" "}
				{after.map((word, i) => (
					<span key={`after-${i}`}>{word} </span>
				))}
				{afterEnd < words.length && <span> ...</span>}
			</div>
		</div>
	)
}
