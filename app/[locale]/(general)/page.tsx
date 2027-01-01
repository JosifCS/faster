import { getTranslations } from "next-intl/server"

import { Hero } from "@/components/hero"
import { type WordDisplayLanguage } from "@/components/word-display"

type LocalePageProps = {
  params: Promise<{ locale: string }>
}

export default async function LocalePage({ params }: LocalePageProps) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "HomePage" })
  const heroWords = t.raw("heroWords") as string[]

  return <Hero words={heroWords} language={locale as WordDisplayLanguage} />
}
