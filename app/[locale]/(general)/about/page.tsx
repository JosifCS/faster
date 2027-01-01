import { getLocale, getTranslations } from "next-intl/server"

import { PageTitle } from "@/components/page-title"
import {
  WordDisplay,
  type WordDisplayLanguage,
} from "@/components/word-display"

export default async function AboutPage() {
  const locale = await getLocale()
  const t = await getTranslations({ locale, namespace: "AboutPage" })
  const description = t("description")
  const storage = t("storage")
  const aboutWords = `${description} ${storage}`
    .split(/\s+/)
    .map((word) => word.replace(/[.,!?;:()]/g, ""))
    .filter(Boolean)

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
          running
          regime="legacy"
          loop
          words={aboutWords}
          size="small"
          language={locale as WordDisplayLanguage}
        />
      </div>
    </section>
  )
}
