import { Navbar } from "@/components/navbar";
import { PageTitle } from "@/components/page-title";

type ReadPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function ReadPage({ params }: ReadPageProps) {
  const { id } = await params;

  return (
    <div className="animated-bg min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-24">
        <section className="mx-auto max-w-3xl space-y-4 pt-16 md:pt-24">
          <PageTitle title="Reading" />
          <p className="text-base text-foreground/80">Document ID: {id}</p>
        </section>
      </main>
    </div>
  );
}
