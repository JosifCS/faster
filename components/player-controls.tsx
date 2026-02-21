"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "./ui/button"
import { ButtonGroup } from "./ui/button-group"
import {
	Backward02Icon,
	Forward02Icon,
	MinusSignIcon,
	PauseIcon,
	PlayIcon,
	PlusSignIcon,
	StopIcon,
} from "@hugeicons/core-free-icons"
import { useTranslations } from "next-intl"

export function PlayerControls({
	play,
	onPlay,
	onPause,
	onStop,
	speedUp,
	slowDown,
	backward,
	forward,
}: {
	play: boolean
	onPlay: () => void
	onPause: () => void
	onStop: () => void
	speedUp: () => void
	slowDown: () => void
	backward: () => void
	forward: () => void
}) {
	const t = useTranslations("PlayerControls")
	return (
		<div className="flex gap-4 justify-center">
			<ButtonGroup>
				<Button
					size="icon-lg"
					onClick={backward}
					aria-label={t("backward")}
				>
					<HugeiconsIcon icon={Backward02Icon} />
				</Button>
				<Button
					size="icon-lg"
					onClick={forward}
					aria-label={t("forward")}
				>
					<HugeiconsIcon icon={Forward02Icon} />
				</Button>
			</ButtonGroup>
			<ButtonGroup>
				<Button
					size="icon-lg"
					disabled={play}
					onClick={onPlay}
					aria-label={t("play")}
				>
					<HugeiconsIcon icon={PlayIcon} />
				</Button>
				<Button size="icon-lg" onClick={onStop} aria-label={t("stop")}>
					<HugeiconsIcon icon={StopIcon} />
				</Button>
				<Button
					size="icon-lg"
					disabled={!play}
					onClick={onPause}
					aria-label={t("pause")}
				>
					<HugeiconsIcon icon={PauseIcon} />
				</Button>
			</ButtonGroup>
			<ButtonGroup>
				<Button
					size="icon-lg"
					onClick={slowDown}
					aria-label={t("slowDown")}
				>
					<HugeiconsIcon icon={MinusSignIcon} />
				</Button>
				<Button
					size="icon-lg"
					onClick={speedUp}
					aria-label={t("speedUp")}
				>
					<HugeiconsIcon icon={PlusSignIcon} />
				</Button>
			</ButtonGroup>
		</div>
	)
}
