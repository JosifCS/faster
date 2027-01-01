import { useCallback, useEffect, useState } from "react"
import { DBSchema, IDBPDatabase, openDB } from "idb"

import { CHUNK_SIZE } from "@/lib/constants"

export interface Book {
  id: string
  name: string
  totalWords: number
  totalChunks: number
  readPosition: number
  createdAt: number
  updatedAt: number
}

export interface BookChunk {
  id: string
  bookId: string
  chunkIndex: number
  words: string[]
}

export interface UserSettings {
  id: "settings"
  theme?: string
  language?: string
  fontSize?: number
  readingSpeed?: number
  updatedAt: number
}

interface FasterDB extends DBSchema {
  books: {
    key: string
    value: Book
  }
  bookChunks: {
    key: string
    value: BookChunk
    indexes: { "by-book": string }
  }
  settings: {
    key: string
    value: UserSettings
  }
}

const DB_NAME = "FasterDB"
const DB_VERSION = 2

let dbInstance: IDBPDatabase<FasterDB> | null = null

const initializeDB = async (): Promise<IDBPDatabase<FasterDB>> => {
  if (dbInstance) {
    return dbInstance
  }

  dbInstance = await openDB<FasterDB>(DB_NAME, DB_VERSION, {
    async upgrade(db, oldVersion, _newVersion, transaction) {
      // Create books store
      if (!db.objectStoreNames.contains("books")) {
        db.createObjectStore("books", { keyPath: "id" })
      }
      // Create bookChunks store
      if (!db.objectStoreNames.contains("bookChunks")) {
        const chunkStore = db.createObjectStore("bookChunks", {
          keyPath: "id",
        })
        chunkStore.createIndex("by-book", "bookId")
      }
      // Create settings store
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "id" })
      }

      // Re-chunk existing books from the legacy 500-word chunks to CHUNK_SIZE.
      // Only IndexedDB requests are awaited here so the versionchange
      // transaction stays alive.
      if (oldVersion < 2) {
        const booksStore = transaction.objectStore("books")
        const chunksStore = transaction.objectStore("bookChunks")
        const books = await booksStore.getAll()

        for (const book of books) {
          const oldChunks = await chunksStore.index("by-book").getAll(book.id)
          oldChunks.sort((a, b) => a.chunkIndex - b.chunkIndex)
          const words = oldChunks.flatMap((chunk) => chunk.words)

          await Promise.all(
            oldChunks.map((chunk) => chunksStore.delete(chunk.id))
          )

          const newChunks: BookChunk[] = []
          for (let i = 0; i < words.length; i += CHUNK_SIZE) {
            const chunkIndex = i / CHUNK_SIZE
            newChunks.push({
              id: `chunk-${book.id}-${chunkIndex}`,
              bookId: book.id,
              chunkIndex,
              words: words.slice(i, i + CHUNK_SIZE),
            })
          }
          await Promise.all(newChunks.map((chunk) => chunksStore.put(chunk)))

          await booksStore.put({ ...book, totalChunks: newChunks.length })
        }
      }
    },
  })

  return dbInstance
}

export const useIndexedDB = () => {
  const [isReady, setIsReady] = useState(false)
  const [db, setDb] = useState<IDBPDatabase<FasterDB> | null>(null)

  useEffect(() => {
    const init = async () => {
      try {
        const database = await initializeDB()
        setDb(database)
        setIsReady(true)
      } catch (error) {
        console.error("Failed to initialize IndexedDB:", error)
      }
    }

    init()
  }, [])

  // Books operations
  const saveBook = useCallback(
    async (bookData: { name: string; content: string }) => {
      if (!db) throw new Error("Database not initialized")

      // Split content into words and group them into chunks
      const words = bookData.content
        .split(/\s+/)
        .filter((word) => word.length > 0)

      const chunks: string[][] = []

      for (let i = 0; i < words.length; i += CHUNK_SIZE) {
        chunks.push(words.slice(i, i + CHUNK_SIZE))
      }

      // Generate book ID
      const bookId = `book-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      const now = Date.now()

      const book: Book = {
        id: bookId,
        name: bookData.name,
        totalWords: words.length,
        totalChunks: chunks.length,
        readPosition: 0,
        createdAt: now,
        updatedAt: now,
      }

      // Save book metadata and chunks in transaction
      const tx = db.transaction(["books", "bookChunks"], "readwrite")
      await tx.objectStore("books").put(book)

      // Save all chunks in parallel within the same transaction
      await Promise.all(
        chunks.map((chunkWords, i) =>
          tx.objectStore("bookChunks").put({
            id: `chunk-${bookId}-${i}`,
            bookId,
            chunkIndex: i,
            words: chunkWords,
          })
        )
      )

      await tx.done
      return book
    },
    [db]
  )

  const getBook = useCallback(
    async (id: string): Promise<Book | undefined> => {
      if (!db) throw new Error("Database not initialized")
      return db.get("books", id)
    },
    [db]
  )

  const getAllBooks = useCallback(async (): Promise<Book[]> => {
    if (!db) throw new Error("Database not initialized")
    return db.getAll("books")
  }, [db])

  const getBookChunk = useCallback(
    async (
      bookId: string,
      chunkIndex: number
    ): Promise<BookChunk | undefined> => {
      if (!db) throw new Error("Database not initialized")
      const chunkId = `chunk-${bookId}-${chunkIndex}`
      return db.get("bookChunks", chunkId)
    },
    [db]
  )

  const getBookChunks = useCallback(
    async (
      bookId: string,
      startIndex: number,
      endIndex: number
    ): Promise<BookChunk[]> => {
      if (!db) throw new Error("Database not initialized")

      // Chunk IDs are deterministic, so fetch only the requested
      // range by key instead of loading every chunk of the book
      const chunkIds: string[] = []
      for (let i = startIndex; i <= endIndex; i++) {
        chunkIds.push(`chunk-${bookId}-${i}`)
      }

      const chunks = await Promise.all(
        chunkIds.map((id) => db.get("bookChunks", id))
      )
      return chunks.filter((chunk): chunk is BookChunk => chunk !== undefined)
    },
    [db]
  )

  const deleteBook = useCallback(
    async (id: string): Promise<void> => {
      if (!db) throw new Error("Database not initialized")

      const tx = db.transaction(["books", "bookChunks"], "readwrite")

      // Delete book metadata
      await tx.objectStore("books").delete(id)

      // Delete all chunks for this book
      const index = tx.objectStore("bookChunks").index("by-book")
      const chunkKeys = await index.getAllKeys(id)
      await Promise.all(
        chunkKeys.map((key) => tx.objectStore("bookChunks").delete(key))
      )

      await tx.done
    },
    [db]
  )

  const updateBookReadPosition = useCallback(
    async (id: string, readPosition: number): Promise<Book> => {
      if (!db) throw new Error("Database not initialized")

      const book = await db.get("books", id)
      if (!book) throw new Error(`Book with id ${id} not found`)

      const updatedBook: Book = {
        ...book,
        readPosition,
        updatedAt: Date.now(),
      }

      await db.put("books", updatedBook)
      return updatedBook
    },
    [db]
  )

  // Settings operations
  const saveSettings = useCallback(
    async (
      settings: Omit<UserSettings, "id" | "updatedAt"> &
        Partial<Pick<UserSettings, "updatedAt">>
    ) => {
      if (!db) throw new Error("Database not initialized")

      const settingsToSave: UserSettings = {
        id: "settings",
        ...settings,
        updatedAt: Date.now(),
      }

      await db.put("settings", settingsToSave)
      return settingsToSave
    },
    [db]
  )

  const getSettings = useCallback(async (): Promise<
    UserSettings | undefined
  > => {
    if (!db) throw new Error("Database not initialized")
    return db.get("settings", "settings")
  }, [db])

  const deleteAllData = useCallback(async (): Promise<void> => {
    if (!db) throw new Error("Database not initialized")
    const tx = db.transaction(["books", "bookChunks", "settings"], "readwrite")
    await Promise.all([
      tx.objectStore("books").clear(),
      tx.objectStore("bookChunks").clear(),
      tx.objectStore("settings").clear(),
    ])
  }, [db])

  return {
    isReady,
    // Books
    saveBook,
    getBook,
    getAllBooks,
    deleteBook,
    updateBookReadPosition,
    // Book Chunks
    getBookChunk,
    getBookChunks,
    // Settings
    saveSettings,
    getSettings,
    // Utilities
    deleteAllData,
  }
}
