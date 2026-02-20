import { Navbar } from "@/components/navbar";
import { getTranslations } from "next-intl/server";

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LibraryPage({ params }: LocalePageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "LibraryPage" });

  return (
    <div className="animated-bg min-h-screen">
      <Navbar />
      <main className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-6 py-24">
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {t("title")}
        </h1>
      </main>
    </div>
  );
}
