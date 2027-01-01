import {
  WordDisplay,
  type WordDisplayLanguage,
} from "@/components/word-display"

type HeroProps = {
  words: string[]
  language?: WordDisplayLanguage
}

export function Hero({ words, language }: HeroProps) {
  return (
    <section className="relative flex w-full items-center justify-center overflow-hidden">
      <div className="relative z-10 flex w-full flex-col items-center gap-6 px-4 text-center">
        <WordDisplay
          running
          loop
          regime="legacy"
          words={words}
          language={language}
          speed={100}
          size="default"
        />
      </div>
    </section>
  )
}
