"use client";

import {
  WordDisplay,
  type WordDisplayLanguage,
} from "@/components/word-display";

type HeroProps = {
  words: string[];
  language?: WordDisplayLanguage;
};

export function Hero({ words, language = "default" }: HeroProps) {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(200,30,30,0.08)_0%,_transparent_70%)]" />

      <div className="relative z-10 flex flex-col items-center gap-6 px-4 text-center">
        <WordDisplay words={words} language={language} size="default" />
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a]/60 to-transparent" />
    </section>
  );
}
