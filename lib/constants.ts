/**
 * Application-wide constants for the Faster speed reading app
 */

/** Number of words per chunk stored in IndexedDB */
export const CHUNK_SIZE = 1000

/** Reading speed limits and defaults (words per minute) */
export const READING_SPEED = {
  MIN: 50,
  MAX: 3000,
  DEFAULT: 300,
  STEP: 50,
} as const

/** Jump intervals for navigation (in seconds) */
export const NAVIGATION = {
  SKIP_DURATION_SECONDS: 15,
} as const

/** Preview lengths for text display */
export const PREVIEW = {
  SHORT: 50,
  LONG: 300,
} as const

/** Context range for word display */
export const CONTEXT = {
  RANGE: 50,
  DISPLAY_RANGE: 30,
} as const
