"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type WordDisplayLanguage = "default" | "cs";
export type WordDisplaySize = "default" | "small";

type WordDisplayProps = {
  words: string[];
  language?: WordDisplayLanguage;
  size?: WordDisplaySize;
  className?: string;
  interval?: number;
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

function tokenizeWord(
  word: string,
  language: WordDisplayLanguage,
): WordToken[] {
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

const sizeClasses: Record<WordDisplaySize, string> = {
  default:
    "w-screen text-8xl sm:text-9xl md:text-[10rem] lg:text-[12rem] font-bold",
  small: "w-full text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold",
};

const verticalMarkerClasses: Record<WordDisplaySize, string> = {
  default: "h-8",
  small: "h-5",
};

const containerPaddingClasses: Record<WordDisplaySize, string> = {
  default: "py-12",
  small: "py-8",
};

export function WordDisplay({
  words,
  language = "default",
  size = "default",
  className,
  interval = 1500,
}: WordDisplayProps) {
  const [index, setIndex] = useState(0);
  const effectiveIntervalMs = interval;

  useEffect(() => {
    if (words.length === 0) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, effectiveIntervalMs);

    return () => clearInterval(interval);
  }, [effectiveIntervalMs, words]);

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
    <div className={cn("relative", containerPaddingClasses[size])}>
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-foreground/25" />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-foreground/25" />

      <span
        className={cn(
          "pointer-events-none absolute top-0 left-1/2 w-px -translate-x-1/2 bg-foreground/35",
          verticalMarkerClasses[size],
        )}
      />
      <span
        className={cn(
          "pointer-events-none absolute bottom-0 left-1/2 w-px -translate-x-1/2 bg-foreground/35",
          verticalMarkerClasses[size],
        )}
      />

      <h1
        className={cn(
          "grid grid-cols-[1fr_auto_1fr] items-baseline tracking-tight text-foreground",
          sizeClasses[size],
          className,
        )}
      >
        <span className="justify-self-end leading-none">{before}</span>
        <span className="px-[0.02em] leading-none text-primary">
          {highlightedChar}
        </span>
        <span className="justify-self-start leading-none">{after}</span>
      </h1>
    </div>
  );
}
