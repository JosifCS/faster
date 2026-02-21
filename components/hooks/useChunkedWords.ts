import { useEffect, useState, useCallback } from "react"

type UseChunkedWordsProps = {
	totalWords: number
	startIndex: number
	chunkSize: number
	onChunkRequest: (startIndex: number, count: number) => Promise<string[]>
	speed: number
	running: boolean
	loop: boolean
}

export function useChunkedWords({
	totalWords,
	startIndex,
	chunkSize,
	onChunkRequest,
	speed,
	running,
	loop,
}: UseChunkedWordsProps) {
	const [currentChunk, setCurrentChunk] = useState<string[]>([])
	const [nextChunk, setNextChunk] = useState<string[]>([])
	const [currentChunkIndex, setCurrentChunkIndex] = useState(0)
	const [wordIndexInChunk, setWordIndexInChunk] = useState(0)
	const [isLoadingNextChunk, setIsLoadingNextChunk] = useState(false)
	const [hasEnded, setHasEnded] = useState(false)
	const [prevStartIndex, setPrevStartIndex] = useState(startIndex)

	const intervalMs = 60000 / speed

	// Funkce pro načtení chunku
	const loadChunk = useCallback(
		async (chunkIndex: number) => {
			if (!onChunkRequest) {
				console.warn("onChunkRequest není definován pro chunked mode")
				return []
			}

			try {
				const globalStartIndex = startIndex + chunkIndex * chunkSize
				const chunk = await onChunkRequest(globalStartIndex, chunkSize)
				return chunk ?? []
			} catch (error) {
				console.error("Chyba při načítání chunku:", error)
				return []
			}
		},
		[onChunkRequest, startIndex, chunkSize],
	)

	// Inicializace prvního chunku a pre-load druhého
	useEffect(() => {
		// Inicializace jen při změně startIndex, ne při změně speed
		if (startIndex === prevStartIndex && currentChunk.length > 0) return

		setPrevStartIndex(startIndex)

		const initializeChunks = async () => {
			const chunk = await loadChunk(0)
			setCurrentChunk(chunk ?? [])
			setCurrentChunkIndex(0)
			setWordIndexInChunk(0)
			setHasEnded(false)

			// Pre-load dalšího chunku
			setIsLoadingNextChunk(true)
			const next = await loadChunk(1)
			setNextChunk(next ?? [])
			setIsLoadingNextChunk(false)
		}

		initializeChunks()
	}, [loadChunk, startIndex, prevStartIndex, currentChunk.length])

	// Effect pro iteraci přes slova v chunked módu
	useEffect(() => {
		if (currentChunk.length === 0 || !running || hasEnded) return

		const interval = setInterval(() => {
			setWordIndexInChunk((prevIndex) => {
				let newIndex = prevIndex + 1

				// Přechod na následující chunk
				if (newIndex >= currentChunk.length) {
					const nextChunkIndex = currentChunkIndex + 1

					// Kontrola, zda jsme na konci všech slov
					const totalChunks = Math.ceil(totalWords / chunkSize)
					if (nextChunkIndex >= totalChunks && !loop) {
						// Konec
						setHasEnded(true)
						return prevIndex
					}

					// Přesuň next chunk na current a načti nový next
					setCurrentChunk(nextChunk)
					setCurrentChunkIndex(nextChunkIndex)
					newIndex = 1

					// Pre-load dalšího chunku
					if (!isLoadingNextChunk) {
						setIsLoadingNextChunk(true)
						;(async () => {
							const nextNextChunk = await loadChunk(
								nextChunkIndex + 1,
							)
							setNextChunk(nextNextChunk ?? [])
							setIsLoadingNextChunk(false)
						})()
					}
				}

				return newIndex
			})
		}, intervalMs)

		return () => clearInterval(interval)
	}, [
		currentChunk,
		currentChunkIndex,
		nextChunk,
		running,
		intervalMs,
		loop,
		totalWords,
		chunkSize,
		isLoadingNextChunk,
		loadChunk,
		hasEnded,
	])

	// Effect pro resetování hasEnded když running nebo loop změní
	useEffect(() => {
		if (running || loop) {
			setHasEnded(false)
		}
	}, [running, loop])

	const currentWord = currentChunk[wordIndexInChunk] ?? ""
	const currentGlobalIndex =
		startIndex + currentChunkIndex * chunkSize + wordIndexInChunk

	return {
		currentWord,
		currentIndex: currentGlobalIndex,
		hasEnded,
	}
}
