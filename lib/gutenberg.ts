export interface GutenbergBook {
  id: number
  title: string
  author: string
  downloads: number
}

const TOP_BOOKS_URL = "https://www.gutenberg.org/browse/scores/top"

const bookTextUrl = (id: number | string) =>
  `https://www.gutenberg.org/cache/epub/${id}/pg${id}.txt`

/** Revalidate the popularity list once a day. */
const TOP_BOOKS_REVALIDATE_SECONDS = 86400

/**
 * Fetches and parses the "Top 100 EBooks last 30 days" list from Project
 * Gutenberg. Responses are cached and revalidated once a day.
 */
export async function fetchTopBooks(): Promise<GutenbergBook[]> {
  const response = await fetch(TOP_BOOKS_URL, {
    next: { revalidate: TOP_BOOKS_REVALIDATE_SECONDS },
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch Gutenberg top books: ${response.status}`)
  }
  return parseTopBooks(await response.text())
}

/**
 * Parses the "Top 100 EBooks last 30 days" section out of the Gutenberg
 * top page HTML.
 */
export function parseTopBooks(html: string): GutenbergBook[] {
  const section = /<h2 id="books-last30">[\s\S]*?<ol>([\s\S]*?)<\/ol>/.exec(
    html
  )
  if (!section) {
    throw new Error("Top 100 books section not found in the Gutenberg page")
  }

  const books: GutenbergBook[] = []
  const entryPattern = /<li><a href="\/ebooks\/(\d+)">([\s\S]*?)<\/a><\/li>/g
  for (const match of section[1].matchAll(entryPattern)) {
    books.push(parseBookEntry(Number(match[1]), match[2]))
  }
  return books
}

/**
 * Parses one list entry of the form "Title by Author (12345)".
 * Entries without an author (e.g. "The King James Version of the Bible")
 * keep the whole text as the title.
 */
function parseBookEntry(id: number, rawText: string): GutenbergBook {
  const text = decodeHtmlEntities(rawText).replace(/\s+/g, " ").trim()

  let title = text
  let downloads = 0
  const downloadsMatch = /^(.*?)\s*\(([\d,]+)\)$/.exec(text)
  if (downloadsMatch) {
    title = downloadsMatch[1]
    downloads = Number(downloadsMatch[2].replace(/,/g, ""))
  }

  let author = ""
  const byIndex = title.lastIndexOf(" by ")
  if (byIndex >= 0) {
    author = title.slice(byIndex + " by ".length).trim()
    title = title.slice(0, byIndex).trim()
  }

  return { id, title, author, downloads }
}

/** Decodes the HTML entities that can appear in Gutenberg link texts. */
function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number(code))
    )
    .replace(/&amp;/g, "&")
}

/**
 * Downloads the plain text of a Gutenberg book. Book texts are immutable,
 * so responses are cached indefinitely.
 */
export async function fetchGutenbergBookText(id: string): Promise<string> {
  const response = await fetch(bookTextUrl(id), {
    next: { revalidate: false },
  })
  if (!response.ok) {
    throw new Error(`Failed to fetch Gutenberg book ${id}: ${response.status}`)
  }
  return stripGutenbergBoilerplate(await response.text())
}

/**
 * Removes the Project Gutenberg license header and footer, keeping only
 * the text between the START/END OF THE PROJECT GUTENBERG EBOOK markers.
 * Returns the whole text when the markers are not present.
 */
export function stripGutenbergBoilerplate(text: string): string {
  const normalized = text.replace(/\r\n/g, "\n")
  const startMarker =
    /^\*\*\*\s*START OF (THE |THIS )?PROJECT GUTENBERG EBOOK[^\n]*\*\*\*[ \t]*$/m.exec(
      normalized
    )
  const endMarker =
    /^\*\*\*\s*END OF (THE |THIS )?PROJECT GUTENBERG EBOOK[^\n]*\*\*\*[ \t]*$/m.exec(
      normalized
    )

  if (startMarker && endMarker && endMarker.index > startMarker.index) {
    return normalized
      .slice(startMarker.index + startMarker[0].length, endMarker.index)
      .trim()
  }
  return normalized.trim()
}
