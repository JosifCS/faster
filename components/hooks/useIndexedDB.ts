import { useCallback, useEffect, useState } from "react"
import { openDB, DBSchema, IDBPDatabase } from "idb"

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
const DB_VERSION = 1

let dbInstance: IDBPDatabase<FasterDB> | null = null

const initializeDB = async (): Promise<IDBPDatabase<FasterDB>> => {
	if (dbInstance) {
		return dbInstance
	}

	dbInstance = await openDB<FasterDB>(DB_NAME, DB_VERSION, {
		upgrade(db) {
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

			// Split content into words and create chunks of 500 words
			const words = bookData.content
				.split(/\s+/)
				.filter((word) => word.length > 0)

			const chunks: string[][] = []
			const CHUNK_SIZE = 500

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

			// Save each chunk separately
			for (let i = 0; i < chunks.length; i++) {
				const chunkId = `chunk-${bookId}-${i}`
				const bookChunk: BookChunk = {
					id: chunkId,
					bookId,
					chunkIndex: i,
					words: chunks[i],
				}
				await tx.objectStore("bookChunks").put(bookChunk)
			}

			await tx.done
			return book
		},
		[db],
	)

	const getBook = useCallback(
		async (id: string): Promise<Book | undefined> => {
			if (!db) throw new Error("Database not initialized")
			return db.get("books", id)
		},
		[db],
	)

	const getAllBooks = useCallback(async (): Promise<Book[]> => {
		if (!db) throw new Error("Database not initialized")
		return db.getAll("books")
	}, [db])

	const getBookChunk = useCallback(
		async (
			bookId: string,
			chunkIndex: number,
		): Promise<BookChunk | undefined> => {
			if (!db) throw new Error("Database not initialized")
			const chunkId = `chunk-${bookId}-${chunkIndex}`
			return db.get("bookChunks", chunkId)
		},
		[db],
	)

	const getBookChunks = useCallback(
		async (
			bookId: string,
			startIndex: number,
			endIndex: number,
		): Promise<BookChunk[]> => {
			if (!db) throw new Error("Database not initialized")
			const index = db
				.transaction("bookChunks")
				.objectStore("bookChunks")
				.index("by-book")
			const allChunks = await index.getAll(bookId)
			return allChunks.filter(
				(chunk) =>
					chunk.chunkIndex >= startIndex &&
					chunk.chunkIndex <= endIndex,
			)
		},
		[db],
	)

	const deleteBook = useCallback(
		async (id: string): Promise<void> => {
			if (!db) throw new Error("Database not initialized")

			const tx = db.transaction(["books", "bookChunks"], "readwrite")

			// Delete book metadata
			await tx.objectStore("books").delete(id)

			// Delete all chunks for this book
			const index = tx.objectStore("bookChunks").index("by-book")
			const chunks = await index.getAll(id)
			for (const chunk of chunks) {
				await tx.objectStore("bookChunks").delete(chunk.id)
			}

			await tx.done
		},
		[db],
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
		[db],
	)

	// Settings operations
	const saveSettings = useCallback(
		async (
			settings: Omit<UserSettings, "id" | "updatedAt"> &
				Partial<Pick<UserSettings, "updatedAt">>,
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
		[db],
	)

	const getSettings = useCallback(async (): Promise<
		UserSettings | undefined
	> => {
		if (!db) throw new Error("Database not initialized")
		return db.get("settings", "settings")
	}, [db])

	const deleteAllData = useCallback(async (): Promise<void> => {
		if (!db) throw new Error("Database not initialized")
		const tx = db.transaction(
			["books", "bookChunks", "settings"],
			"readwrite",
		)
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
