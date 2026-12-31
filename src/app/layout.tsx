import type { Metadata } from "next";
import Link from "next/link";
import { ThemeProvider } from "next-themes";
import Image from "next/image";
import { Menu } from "@/components/menu";
import "@fontsource-variable/inter";
import "./globals.css";

export const metadata: Metadata = {
  title: "TwoStranger.my | Anonymous text chat for adults",
  description: "Meet a stranger by text without sharing your real identity. 18+ only.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <header className="border-b border-line">
            <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-5 py-4 text-sm">
              <Link href="/" className="mr-auto flex items-center gap-2 text-base font-bold"><Image src="/logo.png" alt="" width={32} height={32} />TwoStranger<span className="text-primary">.my</span></Link>
              <Menu />
            </nav>
          </header>
          {children}
          <footer className="border-t border-line">
            <div className="mx-auto flex max-w-5xl flex-wrap gap-5 px-5 py-8 text-sm text-muted">
              <span className="mr-auto">TwoStranger.my. For adults 18 and over.</span>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/friends">Friends</Link>
              <Link href="/safety">Safety</Link>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
