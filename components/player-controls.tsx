"use client"

import {
  Backward02Icon,
  Forward02Icon,
  MinusSignIcon,
  PauseIcon,
  PlayIcon,
  PlusSignIcon,
  StopIcon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useTranslations } from "next-intl"

import { READING_SPEED } from "@/lib/utils"

import { Button } from "./ui/button"
import { ButtonGroup } from "./ui/button-group"

export function PlayerControls({
  play,
  speed,
  index,
  totalWords,
  onPlay,
  onPause,
  onStop,
  speedUp,
  slowDown,
  backward,
  forward,
}: {
  play: boolean
  speed: number
  index: number
  totalWords: number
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
          disabled={index <= 0}
          aria-label={t("backward")}
        >
          <HugeiconsIcon icon={Backward02Icon} />
        </Button>
        <Button
          size="icon-lg"
          onClick={forward}
          disabled={index >= totalWords - 1}
          aria-label={t("forward")}
        >
          <HugeiconsIcon icon={Forward02Icon} />
        </Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button
          size="icon-lg"
          disabled={play || index >= totalWords - 1 || totalWords === 0}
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
          disabled={speed <= READING_SPEED.MIN}
          aria-label={t("slowDown")}
        >
          <HugeiconsIcon icon={MinusSignIcon} />
        </Button>
        <Button
          size="icon-lg"
          onClick={speedUp}
          disabled={speed >= READING_SPEED.MAX}
          aria-label={t("speedUp")}
        >
          <HugeiconsIcon icon={PlusSignIcon} />
        </Button>
      </ButtonGroup>
    </div>
  )
}
