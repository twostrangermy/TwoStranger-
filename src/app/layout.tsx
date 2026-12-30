import type { Metadata } from "next";
import Link from "next/link";
import { ThemeProvider } from "next-themes";
import { ThemeToggle } from "@/components/theme-toggle";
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
              <Link href="/" className="mr-auto text-base font-bold">TwoStranger<span className="text-primary">.my</span></Link>
              <Link href="/friends">Friends</Link>
              <Link href="/safety">Safety</Link>
              <Link href="/login">Log in</Link>
              <Link href="/register">Sign up</Link>
              <ThemeToggle />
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
