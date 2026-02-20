"use client";

import { useState, useEffect } from "react";

type HeroLanguage = "default" | "cs";

type HeroProps = {
  words: string[];
  language?: HeroLanguage;
};

function getHighlightedCharIndex(wordLength: number) {
  if (wordLength <= 1) return 0;
  if (wordLength <= 5) return 1;
  if (wordLength <= 9) return 2;
  if (wordLength <= 13) return 3;
  return 4;
}

type WordToken = {
  text: string;
  start: number;
  end: number;
};

function tokenizeWord(word: string, language: HeroLanguage): WordToken[] {
  const tokens: WordToken[] = [];

  let currentIndex = 0;
  while (currentIndex < word.length) {
    const maybeDigraph = word.slice(currentIndex, currentIndex + 2);
    if (language === "cs" && maybeDigraph.toLowerCase() === "ch") {
      tokens.push({
        text: maybeDigraph,
        start: currentIndex,
        end: currentIndex + 2,
      });
      currentIndex += 2;
      continue;
    }

    tokens.push({
      text: word.slice(currentIndex, currentIndex + 1),
      start: currentIndex,
      end: currentIndex + 1,
    });
    currentIndex += 1;
  }

  return tokens;
}

export function Hero({ words, language = "default" }: HeroProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length === 0) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 1500);

    return () => clearInterval(interval);
  }, [words]);

  if (words.length === 0) {
    return null;
  }

  const currentWord = words[index] ?? "";
  const tokens = tokenizeWord(currentWord, language);
  const highlightedTokenIndex = Math.min(
    tokens.length - 1,
    getHighlightedCharIndex(tokens.length),
  );
  const highlightedToken = tokens[highlightedTokenIndex] ?? {
    text: "",
    start: 0,
    end: 0,
  };
  const before = currentWord.slice(0, highlightedToken.start);
  const highlightedChar = highlightedToken.text;
  const after = currentWord.slice(highlightedToken.end);

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(200,30,30,0.08)_0%,_transparent_70%)]" />

      <div className="relative z-10 flex flex-col items-center gap-6 px-4 text-center">
        <h1 className="grid w-screen grid-cols-[1fr_auto_1fr] items-baseline text-8xl font-bold tracking-tight text-foreground sm:text-9xl md:text-[10rem] lg:text-[12rem]">
          <span className="justify-self-end leading-none">{before}</span>
          <span className="px-[0.02em] leading-none text-primary">
            {highlightedChar}
          </span>
          <span className="justify-self-start leading-none">{after}</span>
        </h1>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a]/60 to-transparent" />
    </section>
  );
}
