import { Navbar } from "@/components/navbar";
import { LibraryPageContent } from "../../../components/library-page-content";
import { libraryTexts } from "@/lib/library-texts";

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LibraryPage({ params }: LocalePageProps) {
  await params;

  return (
    <div className="animated-bg min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-24">
        <section className="mx-auto max-w-3xl space-y-6 pt-16 md:pt-24">
          <LibraryPageContent data={libraryTexts} />
        </section>
      </main>
    </div>
  );
}
