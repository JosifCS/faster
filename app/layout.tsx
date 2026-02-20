import type { Metadata } from "next";
import { headers } from "next/headers";
import { DM_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "faster",
  description: "Rychlost, se kterou to jeste nikdo nezkusil.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = (await headers()).get("x-next-intl-locale") ?? "cs";

  return (
    <html lang={locale} className={`${dmSans.variable} dark`}>
      <body className={`${geistMono.variable} antialiased`}>{children}</body>
    </html>
  );
}
