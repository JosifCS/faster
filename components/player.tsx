"use client"

import { WordDisplay } from "./word-display"
import { PlayerControls } from "./player-controls"
import { WordContext } from "./word-context"
import { useState } from "react"
import { useRouter } from "@/i18n/navigation"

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
	const [startIndex, setStartIndex] = useState(0)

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
		const newIndex = Math.max(0, index - wordsIn15Seconds)
		setStartIndex(newIndex)
		setIndex(newIndex)
	}

	function handleForward() {
		const wordsIn15Seconds = Math.floor((speed * 15) / 60)
		const newIndex = Math.min(totalWords - 1, index + wordsIn15Seconds)
		console.log(`Forward:`, totalWords - 1, index + wordsIn15Seconds)
		setStartIndex(newIndex)
		setIndex(newIndex)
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
				startIndex={startIndex}
				onIndexChange={handleIndexChange}
			/>
			{play ? (
				<div className="h-12"></div>
			) : (
				<WordContext
					index={index}
					totalWords={totalWords}
					onChunkRequest={handleChunkRequest}
				/>
			)}
			<PlayerControls
				play={play}
				index={index}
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
