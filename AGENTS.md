# AGENTS.md

Rules and project map for AI coding agents working in this repository.

---

## Project Overview

**Faster** is a speed-reading web app using the RSVP (Rapid Serial Visual Presentation) technique. Words are flashed one at a time at a fixed screen position so the reader's eyes don't move across lines.

- **No backend.** All user data (books, reading positions, settings) lives in the browser's IndexedDB.
- **Bilingual** (Czech `cs` / English `en`, default `cs`) via `next-intl`.
- **Package manager:** `pnpm` (enforced by `pnpm-workspace.yaml`).

### Tech Stack

| Layer     | Technology                                                         |
| --------- | ------------------------------------------------------------------ |
| Framework | Next.js 16 (App Router, Turbopack)                                 |
| Language  | TypeScript 5 (strict mode)                                         |
| React     | React 19                                                           |
| Styling   | Tailwind CSS 4 + shadcn/ui (style `base-rhea`, Base UI primitives) |
| i18n      | next-intl 4                                                        |
| Storage   | IndexedDB via `idb` 8                                              |
| Icons     | Hugeicons (`@hugeicons/react`)                                     |
| Linting   | ESLint 9 + `eslint-config-next`                                    |

### Commands

```bash
pnpm install        # Install dependencies
pnpm run dev        # Start dev server (localhost:3000)
pnpm run build      # Production build
pnpm run lint       # Run ESLint
pnpm start          # Serve production build
```

Always run `pnpm run lint` and `pnpm run build` before considering a change complete.

---

## Project Map

```
app/
├── layout.tsx                    # Root layout: fonts (DM Sans, Geist Mono), <html lang>, dark mode
├── globals.css                   # Tailwind 4 theme + shadcn CSS variables
├── api/
│   └── gutenberg/book/route.ts   # Downloads Gutenberg book plain texts (proxy)  [route handler]
└── [locale]/
    ├── layout.tsx                # Validates locale, setRequestLocale, NextIntlClientProvider
    ├── (general)/                # Route group: pages WITH navbar + animated background
    │   ├── layout.tsx            # Navbar + max-w-5xl container
    │   ├── page.tsx              # Home — Hero with looping WordDisplay
    │   ├── about/page.tsx        # About — static text + legacy WordDisplay demo
    │   ├── library/page.tsx      # Library — list of saved books
    │   ├── gutenberg/page.tsx    # Gutenberg.org — top 100 + external links, add to library
    │   └── [id]/page.tsx         # Book detail — progress, preview, CTA to read  [client]
    └── (read)/                   # Route group: distraction-free reading (no navbar)
        └── [id]/read/page.tsx    # Reading page — mounts <Player>               [client]

components/
├── ui/                           # shadcn/ui primitives (Base UI-based: button, dialog, dropdown-menu, …)
│   └── …                         # Generated — prefer `pnpm dlx shadcn@latest add <name>` over hand-editing
├── hooks/
│   ├── index.ts                  # Barrel: re-exports all hooks + Book type
│   ├── useIndexedDB.ts           # IndexedDB access: books, chunks, settings + Book/BookChunk types
│   ├── useChunkedWords.ts        # Word iteration over lazy-loaded word chunks
│   ├── useLegacyWords.ts         # Word iteration over a simple in-memory array
│   └── useEndDetection.ts        # Fires onEnd when playback finishes (non-looping)
├── gutenberg-list.tsx            # Gutenberg top-100 list with add-to-library    [client]
├── hero.tsx                      # Landing hero (server component wrapping WordDisplay)
├── navbar.tsx                    # Fixed header: logo, nav links, language switcher  [client]
├── player.tsx                    # Reading orchestrator: state, IndexedDB sync, chunk loading  [client]
├── player-controls.tsx           # Play/pause/stop/speed/skip buttons               [client]
├── word-display.tsx              # Core RSVP renderer — highlights pivot character  [client]
├── word-context.tsx              # Shows surrounding words + progress when paused   [client]
├── library-page-content.tsx      # Library page composition                          [client]
├── library-page-title-dialog.tsx # "Add text" dialog with TXT file upload           [client]
├── library-text-list.tsx         # Book cards with preview, progress, delete        [client]
└── page-title.tsx                # Shared page header (title + optional action slot)

i18n/
├── routing.ts                    # defineRouting: locales ["cs","en"], defaultLocale "cs", localePrefix "never"
├── request.ts                    # getRequestConfig: loads messages/{locale}.json
└── navigation.ts                 # createNavigation: localized Link, useRouter, usePathname, redirect

lib/
├── constants.ts                  # CHUNK_SIZE, READING_SPEED, NAVIGATION, PREVIEW, CONTEXT
├── gutenberg.ts                  # Gutenberg top-100 fetch/parse + book text download (server-only)
├── utils.ts                      # cn() (clsx + tailwind-merge); re-exports constants & book-utils
└── book-utils.ts                 # calculateChunkPosition, calculateProgress, isBookCompleted,
                                  # getPreviewStartPosition, calculateWordsToSkip

messages/
├── cs.json                       # Czech translations (default locale)
└── en.json                       # English translations

proxy.ts                          # next-intl middleware (locale detection via cookie NEXT_LOCALE)
next.config.ts                    # Wrapped with createNextIntlPlugin()
```

---

## Architecture Decisions

### 1. Internationalization (`next-intl`)

- **Locales:** `cs` (default) and `en`. Configured in `i18n/routing.ts`.
- **`localePrefix: "never"`** — the locale is **not** in the URL path. It is stored in the `NEXT_LOCALE` cookie and resolved by middleware (`proxy.ts`). The `[locale]` dynamic segment is still present in the file tree because Next.js App Router requires it for `generateStaticParams`, but users never see it in URLs.
- **Adding a translation:** add the key to **both** `messages/cs.json` and `messages/en.json`. Keys are namespaced by component/page (e.g. `PlayerControls.play`, `LibraryTextList.empty`).
- **Server components** use `getTranslations({ locale, namespace })` from `next-intl/server`.
- **Client components** use `useTranslations(namespace)` from `next-intl`.
- **Navigation:** always import `Link`, `useRouter`, `usePathname`, `redirect` from `@/i18n/navigation`, **never** from `next/navigation` (except `notFound()`).

### 2. Route Groups

- **`(general)`** — standard pages with the navbar and animated background. New content pages go here.
- **`(read)`** — distraction-free reading interface without navbar. The player page lives here.

### 3. Data Layer (IndexedDB)

- Database **`FasterDB`** (version 1) with three object stores:
  - `books` — metadata: `id`, `name`, `totalWords`, `totalChunks`, `readPosition`, `createdAt`, `updatedAt`
  - `bookChunks` — 500-word chunks: `id` (`chunk-{bookId}-{index}`), `bookId`, `chunkIndex`, `words[]`; indexed by `by-book`
  - `settings` — single record (`id: "settings"`): `readingSpeed`, `theme`, `language`, `fontSize`
- All access goes through the **`useIndexedDB()` hook** (`components/hooks/useIndexedDB.ts`). Do not open the database directly elsewhere.
- The hook exposes `isReady` — **always gate IndexedDB operations on `isReady`** before calling any method.
- Book content is split into **500-word chunks** (`CHUNK_SIZE`) on save. This keeps memory usage low for large texts.

### 4. Word Display Regimes

`WordDisplay` (`components/word-display.tsx`) supports two mutually exclusive regimes via a discriminated union prop:

| Regime    | Props                                        | Used by                            |
| --------- | -------------------------------------------- | ---------------------------------- |
| `legacy`  | `words: string[]`                            | Hero, About page (short demos)     |
| `chunked` | `totalWords`, `onChunkRequest`, `startIndex` | Player (full books from IndexedDB) |

- **`legacy`** iterates an in-memory array with `useLegacyWords`.
- **`chunked`** lazy-loads 500-word chunks via the `onChunkRequest(startIndex, count)` callback, pre-loading the next chunk ahead of time (`useChunkedWords`).
- The **pivot character** (the highlighted letter the eye fixates on) is computed by `getHighlightedCharIndex()` based on word length. Czech digraph **`ch`** is treated as a single token by `tokenizeWord()`.

### 5. Reading Position Persistence

- Position is saved to IndexedDB **on pause** and **on component unmount** (see `player.tsx`).
- `lib/book-utils.ts` provides pure helpers: `calculateProgress()`, `isBookCompleted()`, `calculateChunkPosition()`, `getPreviewStartPosition()`, `calculateWordsToSkip()`.

### 6. Constants

All magic numbers live in **`lib/constants.ts`**:

| Constant        | Value                                            | Purpose                               |
| --------------- | ------------------------------------------------ | ------------------------------------- |
| `CHUNK_SIZE`    | `500`                                            | Words per IndexedDB chunk             |
| `READING_SPEED` | `{ MIN: 50, MAX: 3000, DEFAULT: 300, STEP: 50 }` | WPM bounds and step                   |
| `NAVIGATION`    | `{ SKIP_DURATION_SECONDS: 15 }`                  | Skip forward/backward duration        |
| `PREVIEW`       | `{ SHORT: 50, LONG: 300 }`                       | Preview word counts                   |
| `CONTEXT`       | `{ RANGE: 50, DISPLAY_RANGE: 30 }`               | Context words around current position |

Import from `@/lib/utils` (which re-exports everything) or directly from `@/lib/constants`.

---

## Coding Rules

### General

1. **Path alias:** use `@/` for imports (maps to project root, e.g. `@/components/player`, `@/lib/utils`).
2. **Comments in English only.** All code comments must be written in English. When editing a file that contains Czech comments, translate them to English as part of your change. Never add new comments in any language other than English.
3. **User-facing strings:** never hardcode UI text. Always use `next-intl` translations and add keys to both `messages/cs.json` and `messages/en.json`.
4. **TypeScript strict mode** is on. No `any` without an explicit reason.

### Components

5. **Client vs. Server:** add `"use client"` only when you need hooks, event handlers, or browser APIs. Pages under `app/` are Server Components by default; interactive pages (detail, read) are client components.
6. **UI primitives:** files in `components/ui/` are generated by the shadcn/ui registry using **Base UI** (`@base-ui/react`) as the primitive library. **Never hand-edit them.** To add a component, run `pnpm dlx shadcn@latest add <component>`. To modify one, regenerate it via the CLI or wrap it in a new component — do not change the generated file directly. Do not change their APIs.
   - **Base UI uses `render` prop, not `asChild`:** instead of `<Component asChild><Child/></Component>`, use `<Component render={<Child />}>content</Component>`.]
7. **Icons:** use `HugeiconsIcon` from `@hugeicons/react` with icons from `@hugeicons/core-free-icons`. Do not introduce another icon library.
8. **Styling:** use Tailwind CSS 4 classes. Use the `cn()` helper from `@/lib/utils` for conditional classes. Theme colors use CSS variables (`bg-background`, `text-foreground`, `text-primary`, …) — the app is dark-mode only (`className="dark"` on `<html>`).
9. **Component structure:** one component per file, named export (e.g. `export function Player()`), props type defined inline or just above the component.
10. **Prefer semantic HTML over ARIA roles.** Use native elements (`<Link>`, `<button>`, `<nav>`, `<article>`) instead of `role="button"` + `tabIndex` on `<div>`/`<article>`. ARIA roles should only be used when no semantic element exists. All interactive elements must be keyboard accessible.

### Hooks

11. **Custom hooks** live in `components/hooks/` and are re-exported through `components/hooks/index.ts`. Add new hooks to the barrel file.
12. **IndexedDB access** must go through `useIndexedDB()`. Never call `openDB` from `idb` anywhere else.
13. **Timing logic** (intervals for word flipping) lives in `useChunkedWords` / `useLegacyWords`. The interval is `60000 / speed` ms. Do not implement separate timers in components.

### State & Data Flow

14. **Reading position** is the single source of truth in `Book.readPosition`. Update it via `updateBookReadPosition()` — on pause and on unmount, not on every tick.
15. **Speed (WPM)** is persisted in `settings.readingSpeed` via `saveSettings()` and shared across sessions.
16. **Gate on `isReady`:** every IndexedDB operation must check `isReady` from `useIndexedDB()` first.

### File Conventions

17. **Formatting:** all code must be formatted according to **Prettier** rules. Run `pnpm exec prettier --write .` before committing. A `.prettierrc` config should be present at the project root.
18. **Indentation:** spaces, per `.prettierrc` (`useTabs: false`). Prettier is installed as a devDependency; run `pnpm exec prettier --write .` before committing and `pnpm exec prettier --check .` must pass.
19. **Line endings:** the repo currently has mixed CRLF/LF. Do not introduce changes that rewrite line endings repo-wide; let Git handle it.
20. **`proxy.ts` is correct.** Next.js 16 renamed `middleware.ts` to `proxy.ts`. Do not rename it back. The file at the project root is the correct convention.
21. **No `next/navigation` for links:** use `@/i18n/navigation` for `Link`, `useRouter`, `usePathname`. Only `notFound()` comes from `next/navigation`.

### Before Finishing a Task

22. Run `pnpm run lint` — must pass with no new errors.
23. Run `pnpm run build` — must succeed.
24. Run `pnpm exec prettier --check .` — must pass.
25. If you added a translation key, verify it exists in **both** `cs.json` and `en.json`.
26. If you changed `CHUNK_SIZE` or the IndexedDB schema, bump `DB_VERSION` in `useIndexedDB.ts` and handle the `upgrade()` path.

---

## Common Tasks

### Add a new page

1. Create the route under `app/[locale]/(general)/<name>/page.tsx` (or `(read)` for distraction-free).
2. Use `getTranslations` (server) or `useTranslations` (client) for all text.
3. Add translation keys to `messages/cs.json` and `messages/en.json`.
4. If it needs navigation, add a link in `components/navbar.tsx`.

### Add a new UI component (shadcn)

```bash
pnpm dlx shadcn@latest add <component-name>
```

### Add a new translation key

1. Add the key under the appropriate namespace in `messages/cs.json`.
2. Add the same key in `messages/en.json`.
3. Reference it with `t("key")` (client) or `getTranslations` (server).

### Modify reading behavior (speed, chunking, display)

- Speed bounds/step: `lib/constants.ts` → `READING_SPEED`
- Chunk size: `lib/constants.ts` → `CHUNK_SIZE` (also update IndexedDB if already-deployed data exists)
- Word iteration logic: `components/hooks/useChunkedWords.ts` or `useLegacyWords.ts`
- Pivot character / tokenization: `components/word-display.tsx` → `getHighlightedCharIndex()`, `tokenizeWord()`
- Skip duration: `lib/constants.ts` → `NAVIGATION.SKIP_DURATION_SECONDS`

### Add a new IndexedDB store or change schema

1. Update the `FasterDB` interface in `components/hooks/useIndexedDB.ts`.
2. Bump `DB_VERSION`.
3. Add the upgrade path in `upgrade(db)`.
4. Expose new operations through the `useIndexedDB()` return value.
