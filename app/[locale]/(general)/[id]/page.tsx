import { Link } from "@/i18n/navigation";

import { PageTitle } from "@/components/page-title";
import { Button } from "@/components/ui/button";
import { getLibraryTextById } from "@/lib/library-texts";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

type DetailPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function DetailPage({ params }: DetailPageProps) {
  const { locale, id } = await params;
  const t = await getTranslations({ locale, namespace: "ReadDetailPage" });
  const text = getLibraryTextById(id);

  if (!text) return notFound();

  const ctaLabel =
    text.progressPercent >= 100
      ? t("cta.reread")
      : text.progressPercent > 0
        ? t("cta.continue")
        : t("cta.start");

  return (
    <section className="space-y-6 pt-16 md:pt-24 w-full">
      <PageTitle title={text.title}>
        <Button asChild>
          <Link href={`/${id}/read`}>{ctaLabel}</Link>
        </Button>
      </PageTitle>

      <p className="text-sm text-foreground/80">
        {t("progress")}: {text.progressPercent}%
      </p>
    </section>
  );
}
