import { Navbar } from "@/components/navbar";
import { PageTitle } from "@/components/page-title";

import { getLibraryTextById } from "@/lib/library-texts";
import { getTranslations } from "next-intl/server";

type ReadPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function ReadPage({ params }: ReadPageProps) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "ReadPage" });
  const text = getLibraryTextById(id);

  if (!text) {
    return (
      <div className="animated-bg min-h-screen">
        <Navbar />
        <main className="mx-auto max-w-5xl px-6 py-24">
          <section className="mx-auto max-w-3xl space-y-4 pt-16 md:pt-24">
            <PageTitle title={t("notFoundTitle")} />
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="animated-bg min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-24">
        <section className="mx-auto max-w-3xl space-y-4 pt-16 md:pt-24">
          <PageTitle title={t("title", { title: text.title })} />
          <p className="text-base text-foreground/80">
            {t("documentId")}: {id}
          </p>
        </section>
      </main>
    </div>
  );
}
