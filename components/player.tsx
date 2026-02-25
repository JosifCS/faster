"use client"

import { WordDisplay } from "./word-display"
import { PlayerControls } from "./player-controls"
import { WordContext } from "./word-context"
import { useState, useEffect } from "react"
import { useRouter } from "@/i18n/navigation"
import { useChunkedWords } from "./hooks"

export function Player({
	backUrl,
	totalWords,
}: {
	backUrl: string
	totalWords: number
}) {
	const { push } = useRouter()
	const [play, setPlay] = useState(true)
	const [speed, setSpeed] = useState(300)
	const [index, setIndex] = useState(0)
	const [jumpToken, setJumpToken] = useState(0)

	function handlePlay() {
		setPlay(true)
	}

	function handlePause() {
		setPlay(false)
	}

	function handleStop() {
		setPlay(false)
		push(backUrl)
	}

	function handleSpeedUp() {
		setSpeed((prevSpeed) => prevSpeed + 50)
	}

	function handleSlowDown() {
		setSpeed((prevSpeed) => Math.max(50, prevSpeed - 50))
	}

	function handleBackward() {
		const wordsIn15Seconds = Math.floor((speed * 15) / 60)
		const newIndex = Math.max(
			0,
			chunkedData.currentIndex - wordsIn15Seconds,
		)
		setIndex(newIndex)
		setJumpToken((prev) => prev + 1)
	}

	function handleForward() {
		const wordsIn15Seconds = Math.floor((speed * 15) / 60)
		const newIndex = Math.min(
			totalWords - 1,
			chunkedData.currentIndex + wordsIn15Seconds,
		)
		setIndex(newIndex)
		setJumpToken((prev) => prev + 1)
	}

	async function handleChunkRequest(
		startIndex: number,
		count: number,
	): Promise<string[]> {
		await new Promise((resolve) => setTimeout(resolve, 1000))
		return new Array(count)
			.fill(0)
			.map((_, i) => `Word ${startIndex + i + 1}`)
	}

	const chunkedData = useChunkedWords({
		totalWords,
		startIndex: 0,
		chunkSize: 500,
		onChunkRequest: handleChunkRequest,
		speed,
		running: play,
		loop: false,
		targetIndex: index,
		jumpToken,
	})

	// Synchronizovat index state s aktuální pozicí když se dá pauza
	useEffect(() => {
		if (!play) {
			setIndex(chunkedData.currentIndex)
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [play]) // Jen při změně play, ne při změně currentIndex

	function handleIndexChange(newIndex: number) {
		setIndex(newIndex)
	}

	return (
		<div className="space-y-16">
			<WordDisplay
				regime="chunked"
				speed={speed}
				onChunkRequest={handleChunkRequest}
				totalWords={totalWords}
				running={play}
				language={"cs"}
				size="small"
				startIndex={0}
				onIndexChange={handleIndexChange}
				currentWord={chunkedData.currentWord}
				currentIndex={chunkedData.currentIndex}
			/>
			{play ? (
				<div className="h-12"></div>
			) : (
				<WordContext
					index={chunkedData.currentIndex}
					totalWords={totalWords}
					speed={speed}
					onChunkRequest={handleChunkRequest}
					currentChunk={chunkedData.currentChunk}
					nextChunk={chunkedData.nextChunk}
					currentChunkStartIndex={chunkedData.currentChunkIndex * 500}
				/>
			)}
			<PlayerControls
				play={play}
				index={chunkedData.currentIndex}
				speed={speed}
				totalWords={totalWords}
				onPlay={handlePlay}
				onPause={handlePause}
				onStop={handleStop}
				speedUp={handleSpeedUp}
				slowDown={handleSlowDown}
				backward={handleBackward}
				forward={handleForward}
			/>
		</div>
	)
}
