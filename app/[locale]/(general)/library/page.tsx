import { LibraryPageContent } from "@/components/library-page-content";

import { libraryTexts } from "@/lib/library-texts";

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LibraryPage({ params }: LocalePageProps) {
  await params;

  return (
    <section className="space-y-6 pt-16 md:pt-24 w-full">
      <LibraryPageContent data={libraryTexts} />
    </section>
  );
}
