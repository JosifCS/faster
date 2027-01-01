import type { Metadata } from "next";
import { headers } from "next/headers";
import { DM_Sans, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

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
    <html lang={locale} className={cn("dark", "font-sans", inter.variable)}>
      <body className={`${geistMono.variable} antialiased`}>{children}</body>
    </html>
  );
}
