import { Navbar } from "@/components/navbar";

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
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Reading
          </h1>
          <p className="text-base text-foreground/80">Document ID: {id}</p>
        </section>
      </main>
    </div>
  );
}
