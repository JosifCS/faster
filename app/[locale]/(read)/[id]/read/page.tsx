import { getLibraryTextById } from "@/lib/library-texts";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

import { Player } from "@/components/player";

type ReadPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function ReadPage({ params }: ReadPageProps) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "ReadPage" });
  const text = getLibraryTextById(id);

  if (!text) return notFound();

  return (
    <div className="static-bg min-h-screen">
      <main className="min-h-screen mx-auto max-w-5xl px-6 py-24 flex fle-col">
        <section className="space-y-6 w-full self-center">
          <Player backUrl={`/${id}`} />
        </section>
      </main>
    </div>
  );
}
