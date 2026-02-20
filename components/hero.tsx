"use client";

import { useState, useEffect } from "react";

const words = [
  { before: "fas", after: "ter" },
  { before: "str", after: "onger" },
  { before: "sma", after: "rter" },
  { before: "bol", after: "der" },
  { before: "sha", after: "rper" },
  { before: "clo", after: "ser  " },
];

export function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % words.length);
    }, 1666);
    return () => clearInterval(interval);
  }, []);

  const current = words[index];

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(200,30,30,0.08)_0%,_transparent_70%)]" />

      <div className="relative z-10 flex flex-col items-center gap-6 px-4 text-center">
        <h1 className="flex items-baseline text-8xl font-bold tracking-tight text-foreground sm:text-9xl md:text-[10rem] lg:text-[12rem]">
          <span className="inline-block w-[4.5ch] text-right leading-none">
            {current.before.substring(0, current.before.length - 1)}
          </span>
          <span className="text-primary">
            {current.before.substring(current.before.length - 1)}
          </span>
          <span className="inline-block text-left leading-none">
            {current.after}
          </span>
        </h1>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a]/60 to-transparent" />
    </section>
  );
}
