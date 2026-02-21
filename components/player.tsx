"use client"

import { WordDisplay } from "./word-display"
import { PlayerControls } from "./player-controls"
import { useState } from "react"
import { useRouter } from "@/i18n/navigation"

export function Player({ backUrl }: { backUrl: string }) {
	const { push } = useRouter()
	const [play, setPlay] = useState(true)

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
		console.log("Speed Up")
	}

	function handleSlowDown() {
		console.log("Slow Down")
	}

	function handleBackward() {
		console.log("Backward")
	}

	function handleForward() {
		console.log("Forward")
	}

	async function handleChunkRequest(
		startIndex: number,
		count: number,
	): Promise<string[]> {
		console.log(
			`Requesting chunk: startIndex=${startIndex}, count=${count}`,
		)
		await new Promise((resolve) => setTimeout(resolve, 1000))
		console.log(`Chunk loaded: startIndex=${startIndex}, count=${count}`)
		return new Array(count)
			.fill(0)
			.map((_, i) => `Word ${startIndex + i + 1}`)
	}

	return (
		<div className="space-y-6">
			<WordDisplay
				regime="chunked"
				speed={1500}
				onChunkRequest={handleChunkRequest}
				totalWords={5000}
				running={play}
				language={"cs"}
				size="small"
			/>
			<PlayerControls
				play={play}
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
