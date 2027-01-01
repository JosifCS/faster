import { useEffect } from "react"

type UseEndDetectionProps = {
  hasEnded: boolean
  loop: boolean
  onEnd?: () => void
}

export function useEndDetection({
  hasEnded,
  loop,
  onEnd,
}: UseEndDetectionProps) {
  // Effect pro volání onEnd callbacku
  useEffect(() => {
    if (hasEnded && !loop && onEnd) {
      onEnd()
    }
  }, [hasEnded, loop, onEnd])
}
