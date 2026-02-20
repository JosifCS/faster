import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";

const heroWords = [
  "faster",
  "rychlejší",
  "čtení",
  "vašich",
  "knih",
  "a",
  "textů",
];

export default function Page() {
  return (
    <div className="animated-bg min-h-screen">
      <Navbar />
      <main>
        <Hero words={heroWords} language="cs" />
      </main>
    </div>
  );
}
