"use client";

import { WordDisplay } from "./word-display";
import { PlayerControls } from "./player-controls";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";

export function Player({ backUrl }: { backUrl: string }) {
  const { push } = useRouter();
  const [play, setPlay] = useState(true);

  function handlePlay() {
    setPlay(true);
  }

  function handlePause() {
    setPlay(false);
  }

  function handleStop() {
    setPlay(false);
    push(backUrl);
  }

  function handleSpeedUp() {
    console.log("Speed Up");
  }

  function handleSlowDown() {
    console.log("Slow Down");
  }

  function handleBackward() {
    console.log("Backward");
  }

  function handleForward() {
    console.log("Forward");
  }

  return (
    <div className="space-y-6">
      <WordDisplay words={["ahoj", "světe"]} language={"cs"} size="small" />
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
  );
}
