import { useEffect, useState } from "react"

type UseLegacyWordsProps = {
  words: string[]
  speed: number
  running: boolean
  loop: boolean
}

export function useLegacyWords({
  words,
  speed,
  running,
  loop,
}: UseLegacyWordsProps) {
  const [index, setIndex] = useState(0)
  const [hasEnded, setHasEnded] = useState(false)

  const intervalMs = 60000 / speed

  // Effect pro iteraci přes slova v legacy módu
  useEffect(() => {
    if (words.length === 0 || !running || hasEnded) return

    const interval = setInterval(() => {
      setIndex((prev) => {
        const nextIndex = (prev + 1) % words.length

        // Detekce konce - když jsme zpátky na 0 a loop = false
        if (nextIndex === 0 && !loop) {
          setHasEnded(true)
          return prev
        }

        return nextIndex
      })
    }, intervalMs)

    return () => clearInterval(interval)
  }, [intervalMs, words, running, loop, hasEnded])

  // Effect pro resetování hasEnded když running nebo loop změní
  useEffect(() => {
    if (running || loop) {
      setHasEnded(false)
    }
  }, [running, loop])

  const currentWord = words[index] ?? ""

  return {
    currentWord,
    hasEnded,
  }
}
