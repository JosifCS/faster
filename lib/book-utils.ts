import type { Book } from "@/components/hooks"

import { CHUNK_SIZE } from "./constants"

/**
 * Calculates the chunk index and position within chunk for a given read position
 */
export function calculateChunkPosition(readPosition: number) {
  const chunkIndex = Math.floor(readPosition / CHUNK_SIZE)
  const positionInChunk = readPosition % CHUNK_SIZE
  return { chunkIndex, positionInChunk }
}

/**
 * Determines if a book is fully read
 */
export function isBookCompleted(book: Book): boolean {
  return book.readPosition >= book.totalWords - 1
}

/**
 * Calculates reading progress as a percentage
 */
export function calculateProgress(book: Book): number {
  if (isBookCompleted(book)) {
    return 100
  }
  return Math.round(((book.readPosition + 1) / book.totalWords) * 100)
}

/**
 * Gets the starting position for preview based on book completion status
 * Returns chunk index 0, position 0 if book is completed, otherwise the current position
 */
export function getPreviewStartPosition(book: Book) {
  if (isBookCompleted(book)) {
    return { chunkIndex: 0, positionInChunk: 0 }
  }
  return calculateChunkPosition(book.readPosition)
}

/**
 * Calculates the number of words to skip based on current speed
 * @param speed Words per minute
 * @param seconds Duration in seconds
 * @returns Number of words to skip
 */
export function calculateWordsToSkip(speed: number, seconds: number): number {
  return Math.floor((speed * seconds) / 60)
}
