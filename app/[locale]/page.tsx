import { getTranslations } from "next-intl/server";
import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LocalePage({ params }: LocalePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomePage" });
  const heroWords = t.raw("heroWords") as string[];

  return (
    <div className="animated-bg min-h-screen">
      <Navbar />
      <main>
        <Hero words={heroWords} language={locale === "cs" ? "cs" : "default"} />
      </main>
    </div>
  );
}
