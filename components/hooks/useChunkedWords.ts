import { useCallback, useEffect, useState } from "react"

import { CHUNK_SIZE } from "@/lib/utils"

type UseChunkedWordsProps = {
  totalWords: number
  startIndex: number
  chunkSize: number
  onChunkRequest: (startIndex: number, count: number) => Promise<string[]>
  speed: number
  running: boolean
  loop: boolean
  targetIndex?: number
  jumpToken?: number
}

export function useChunkedWords({
  totalWords,
  startIndex,
  chunkSize,
  onChunkRequest,
  speed,
  running,
  loop,
  targetIndex,
  jumpToken,
}: UseChunkedWordsProps) {
  const [currentChunk, setCurrentChunk] = useState<string[]>([])
  const [nextChunk, setNextChunk] = useState<string[]>([])
  const [currentChunkIndex, setCurrentChunkIndex] = useState(0)
  const [wordIndexInChunk, setWordIndexInChunk] = useState(0)
  const [isLoadingNextChunk, setIsLoadingNextChunk] = useState(false)
  const [hasEnded, setHasEnded] = useState(false)
  const [prevStartIndex, setPrevStartIndex] = useState(startIndex)
  const [prevTargetIndex, setPrevTargetIndex] = useState(targetIndex)
  const [prevJumpToken, setPrevJumpToken] = useState(jumpToken)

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
    [onChunkRequest, startIndex, chunkSize]
  )

  // Inicializace prvního chunku a pre-load druhého
  useEffect(() => {
    // Inicializace jen při změně startIndex, ne při změně speed
    if (startIndex === prevStartIndex && currentChunk.length > 0) return

    const initializeChunks = async () => {
      setPrevStartIndex(startIndex)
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

  // Handler pro přeskočení na targetIndex
  useEffect(() => {
    if (targetIndex === undefined) return
    if (currentChunk.length === 0) return

    const hasJumpToken = jumpToken !== undefined
    const shouldJump = hasJumpToken
      ? jumpToken !== prevJumpToken
      : targetIndex !== prevTargetIndex

    if (!shouldJump) return

    // Během běhu ignorujeme targetIndex, pokud nejde o explicitni jump
    if (running && !hasJumpToken) return

    const jumpToIndex = async () => {
      setPrevTargetIndex(targetIndex)
      if (hasJumpToken) {
        setPrevJumpToken(jumpToken)
      }
      const relativeIndex = targetIndex - startIndex
      const targetChunkIndex = Math.floor(relativeIndex / CHUNK_SIZE)
      const targetWordInChunk = relativeIndex % CHUNK_SIZE

      // Pokud je target v aktuálním nebo next chunku, jen přeskočíme
      if (targetChunkIndex === currentChunkIndex) {
        setWordIndexInChunk(targetWordInChunk)
        setHasEnded(false)
      } else if (
        targetChunkIndex === currentChunkIndex + 1 &&
        nextChunk.length > 0
      ) {
        setCurrentChunk(nextChunk)
        setCurrentChunkIndex(targetChunkIndex)
        setWordIndexInChunk(targetWordInChunk)
        setHasEnded(false)
        // Načíst nový nextChunk
        setIsLoadingNextChunk(true)
        const newNext = await loadChunk(targetChunkIndex + 1)
        setNextChunk(newNext ?? [])
        setIsLoadingNextChunk(false)
      } else {
        // Jinak musíme načíst nové chunky
        const chunk = await loadChunk(targetChunkIndex)
        setCurrentChunk(chunk ?? [])
        setCurrentChunkIndex(targetChunkIndex)
        setWordIndexInChunk(targetWordInChunk)
        setHasEnded(false)
        // Pre-load dalšího chunku
        setIsLoadingNextChunk(true)
        const next = await loadChunk(targetChunkIndex + 1)
        setNextChunk(next ?? [])
        setIsLoadingNextChunk(false)
      }
    }

    jumpToIndex()
  }, [
    targetIndex,
    prevTargetIndex,
    jumpToken,
    prevJumpToken,
    currentChunk.length,
    startIndex,
    chunkSize,
    currentChunkIndex,
    nextChunk,
    loadChunk,
    running,
  ])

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
              const nextNextChunk = await loadChunk(nextChunkIndex + 1)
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

  // Effect pro resetování hasEnded a prevTargetIndex když running změní
  useEffect(() => {
    if (running) {
      setHasEnded(false)
      // Resetovat prevTargetIndex, aby forward/backward fungovaly po dalším zastavení
      setPrevTargetIndex(undefined)
    }
  }, [running])

  const currentWord = currentChunk[wordIndexInChunk] ?? ""
  const currentGlobalIndex =
    startIndex + currentChunkIndex * CHUNK_SIZE + wordIndexInChunk

  return {
    currentWord,
    currentIndex: currentGlobalIndex,
    hasEnded,
    currentChunk,
    nextChunk,
    currentChunkIndex,
    wordIndexInChunk,
  }
}
