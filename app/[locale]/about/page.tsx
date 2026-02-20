import { Navbar } from "@/components/navbar";
import { getTranslations } from "next-intl/server";

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AboutPage({ params }: LocalePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AboutPage" });

  return (
    <div className="animated-bg min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-24">
        <section className="mx-auto max-w-3xl space-y-6 pt-16 md:pt-24">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h1>
          <p className="text-base leading-relaxed text-foreground/90 md:text-lg">
            {t("description")}
          </p>
          <p className="text-base leading-relaxed text-foreground/90 md:text-lg">
            {t("storage")}
          </p>
        </section>
      </main>
    </div>
  );
}
