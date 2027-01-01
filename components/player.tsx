"use client"

import { useCallback, useEffect, useState } from "react"
import { useLocale } from "next-intl"

import { useRouter } from "@/i18n/navigation"
import {
  calculateWordsToSkip,
  CHUNK_SIZE,
  NAVIGATION,
  READING_SPEED,
} from "@/lib/utils"

import { useChunkedWords, useIndexedDB } from "./hooks"
import { PlayerControls } from "./player-controls"
import { WordContext } from "./word-context"
import { WordDisplay, type WordDisplayLanguage } from "./word-display"

export function Player({
  backUrl,
  totalWords,
  bookId,
}: {
  backUrl: string
  totalWords: number
  bookId: string
}) {
  const { push } = useRouter()
  const locale = useLocale()
  const {
    getBookChunks,
    updateBookReadPosition,
    isReady,
    getSettings,
    saveSettings,
    getBook,
  } = useIndexedDB()
  const [play, setPlay] = useState(false)
  const [speed, setSpeed] = useState<number>(READING_SPEED.DEFAULT)
  const [index, setIndex] = useState(0)
  const [startIndex, setStartIndex] = useState(0)
  const [jumpToken, setJumpToken] = useState(0)
  const [initialized, setInitialized] = useState(false)

  // Počkat až bude databáze připravená před inicializací
  useEffect(() => {
    if (isReady && !initialized) {
      const loadData = async () => {
        try {
          // Načíst nastavení rychlosti
          const settings = await getSettings()
          if (settings?.readingSpeed) {
            setSpeed(settings.readingSpeed)
          }

          // Načíst uloženou pozici knihy
          const book = await getBook(bookId)
          if (book) {
            setStartIndex(book.readPosition)
            setIndex(book.readPosition)
          }
        } catch (error) {
          console.error("Failed to load data:", error)
        }
        setInitialized(true)
      }
      loadData()
    }
  }, [isReady, initialized, getSettings, getBook, bookId])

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
    const newSpeed = speed + READING_SPEED.STEP
    setSpeed(newSpeed)
    if (isReady) {
      saveSettings({ readingSpeed: newSpeed }).catch((error) =>
        console.error("Failed to save speed:", error)
      )
    }
  }

  function handleSlowDown() {
    const newSpeed = Math.max(READING_SPEED.MIN, speed - READING_SPEED.STEP)
    setSpeed(newSpeed)
    if (isReady) {
      saveSettings({ readingSpeed: newSpeed }).catch((error) =>
        console.error("Failed to save speed:", error)
      )
    }
  }

  function handleBackward() {
    const wordsToSkip = calculateWordsToSkip(
      speed,
      NAVIGATION.SKIP_DURATION_SECONDS
    )
    const newIndex = Math.max(0, chunkedData.currentIndex - wordsToSkip)
    setIndex(newIndex)
    setJumpToken((prev) => prev + 1)
  }

  function handleForward() {
    const wordsToSkip = calculateWordsToSkip(
      speed,
      NAVIGATION.SKIP_DURATION_SECONDS
    )
    const newIndex = Math.min(
      totalWords - 1,
      chunkedData.currentIndex + wordsToSkip
    )
    setIndex(newIndex)
    setJumpToken((prev) => prev + 1)
  }

  const handleChunkRequest = useCallback(
    async (startIndex: number, count: number): Promise<string[]> => {
      // Vyčkat, až bude databáze připravena a inicializována
      if (!isReady || !initialized) {
        console.warn("Database not ready yet or not initialized")
        return []
      }

      // Vypočítej které chunky jsou potřeba (každý chunk má definovaný počet slov)
      const startChunkIndex = Math.floor(startIndex / CHUNK_SIZE)
      const endIndex = startIndex + count - 1
      const endChunkIndex = Math.floor(endIndex / CHUNK_SIZE)

      try {
        const chunks = await getBookChunks(
          bookId,
          startChunkIndex,
          endChunkIndex
        )

        // Sloučit všechna slova z načtených chunků
        const allWords = chunks.flatMap((chunk) => chunk.words)

        // Vrátit jen slova v požadovaném rozsahu
        const offset = startIndex - startChunkIndex * CHUNK_SIZE
        return allWords.slice(offset, offset + count)
      } catch (error) {
        console.error("Error loading chunks:", error)
        return new Array(count).fill("ERROR")
      }
    },
    [isReady, initialized, getBookChunks, bookId]
  )

  const chunkedData = useChunkedWords({
    totalWords,
    startIndex,
    chunkSize: CHUNK_SIZE,
    onChunkRequest: handleChunkRequest,
    speed,
    running: play && isReady && initialized,
    loop: false,
    targetIndex: index,
    jumpToken,
  })

  // Synchronizovat index state s aktuální pozicí když se dá pauza
  useEffect(() => {
    if (!play) {
      setIndex(chunkedData.currentIndex)
      // Uložit pozici do databáze když se pauza
      if (isReady) {
        updateBookReadPosition(bookId, chunkedData.currentIndex)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]) // Jen při změně play, ne při změně currentIndex

  // Uložit pozici když je komponenta unmounted nebo stránka opuštěna
  useEffect(() => {
    return () => {
      if (isReady && chunkedData.currentIndex >= 0) {
        updateBookReadPosition(bookId, chunkedData.currentIndex).catch(
          (error) => console.error("Failed to save position on unmount:", error)
        )
      }
    }
  }, [bookId, isReady, updateBookReadPosition, chunkedData.currentIndex])

  function handleIndexChange(newIndex: number) {
    setIndex(newIndex)
  }

  if (!initialized) {
    return null
  }

  return (
    <div className="space-y-16">
      <WordDisplay
        regime="chunked"
        speed={speed}
        onChunkRequest={handleChunkRequest}
        totalWords={totalWords}
        running={play}
        language={locale as WordDisplayLanguage}
        size="small"
        startIndex={startIndex}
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
          currentChunkStartIndex={
            startIndex + chunkedData.currentChunkIndex * CHUNK_SIZE
          }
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
