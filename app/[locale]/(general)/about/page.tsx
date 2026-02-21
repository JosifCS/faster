import { PageTitle } from "@/components/page-title";
import { WordDisplay } from "@/components/word-display";
import { getTranslations } from "next-intl/server";

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AboutPage({ params }: LocalePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AboutPage" });
  const description = t("description");
  const storage = t("storage");
  const aboutWords = `${description} ${storage}`
    .split(/\s+/)
    .map((word) => word.replace(/[.,!?;:()]/g, ""))
    .filter(Boolean);

  return (
    <section className="space-y-6 pt-16 md:pt-24 w-full">
      <PageTitle title={t("title")} />
      <p className="text-base leading-relaxed text-foreground/90 md:text-lg">
        {description}
      </p>
      <p className="text-base leading-relaxed text-foreground/90 md:text-lg">
        {storage}
      </p>
      <div className="pt-2">
        <WordDisplay
          words={aboutWords}
          size="small"
          interval={700}
          language={locale === "cs" ? "cs" : "default"}
        />
      </div>
    </section>
  );
}
