import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "./ui/button";
import { ButtonGroup } from "./ui/button-group";
import {
  Backward02Icon,
  Forward02Icon,
  MinusSignIcon,
  PauseIcon,
  PlayIcon,
  PlusSignIcon,
  StopIcon,
} from "@hugeicons/core-free-icons";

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
  play: boolean;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  speedUp: () => void;
  slowDown: () => void;
  backward: () => void;
  forward: () => void;
}) {
  return (
    <div className="flex gap-4 justify-center">
      <ButtonGroup aria-label="Button group">
        <Button size="icon-lg" onClick={backward}>
          <HugeiconsIcon icon={Backward02Icon} />
        </Button>
        <Button size="icon-lg" onClick={forward}>
          <HugeiconsIcon icon={Forward02Icon} />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Button group">
        <Button size="icon-lg" disabled={play} onClick={onPlay}>
          <HugeiconsIcon icon={PlayIcon} />
        </Button>
        <Button size="icon-lg" onClick={onStop}>
          <HugeiconsIcon icon={StopIcon} />
        </Button>
        <Button size="icon-lg" disabled={!play} onClick={onPause}>
          <HugeiconsIcon icon={PauseIcon} />
        </Button>
      </ButtonGroup>
      <ButtonGroup aria-label="Button group">
        <Button size="icon-lg" onClick={slowDown}>
          <HugeiconsIcon icon={MinusSignIcon} />
        </Button>
        <Button size="icon-lg" onClick={speedUp}>
          <HugeiconsIcon icon={PlusSignIcon} />
        </Button>
      </ButtonGroup>
    </div>
  );
}
