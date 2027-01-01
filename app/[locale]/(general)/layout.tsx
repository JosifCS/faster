import { Navbar } from "@/components/navbar";

export default async function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="animated-bg min-h-screen">
      <Navbar />
      <main className="min-h-screen mx-auto max-w-5xl px-6 py-24 flex flex-col">
        {children}
      </main>
    </div>
  );
}
