import { siteUrl } from "@/lib/site";
import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { ThemeProvider } from "next-themes";
import Image from "next/image";
import { Background } from "@/components/app-tools";
import { HomeOnly } from "@/components/home-only";
import { Analytics } from "@/components/analytics";
import { GooglePrompt } from "@/components/google-prompt";
import { Menu } from "@/components/menu";
import "@fontsource-variable/inter";
import "@fontsource/noto-color-emoji";
import "./globals.css";

const title = "TwoStranger.my | Random anonymous chat with strangers";
const description = "Free anonymous random text chat for adults. Meet strangers from Malaysia, Bangladesh and worldwide, without sharing your identity. 18+.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | TwoStranger.my" },
  description,
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  keywords: ["random chat", "anonymous chat", "chat with strangers", "Malaysia chat", "Bangladesh chat"],
  openGraph: { title, description, siteName: "TwoStranger.my", type: "website", images: [{ url: "/og.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f8fafc" }, { media: "(prefers-color-scheme: dark)", color: "#111318" }] };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Background />
          <GooglePrompt />
          <Analytics />
          <header className="border-b border-line">
            <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-5 py-4 text-sm">
              <Menu />
              <Link href="/" className="mr-auto flex items-center gap-2 text-base font-bold"><Image src="/logo.png" alt="" width={32} height={32} /><span>TwoStranger<span className="text-primary">.my</span></span></Link>
            </nav>
          </header>
          {children}
          <HomeOnly>
          <footer className="border-t border-line">
            <div className="mx-auto flex max-w-5xl flex-wrap gap-5 px-5 py-8 text-sm text-muted">
              <span className="mr-auto">TwoStranger.my. For adults 18 and over.</span>
              <Link className="py-2" href="/privacy">Privacy</Link>
              <Link className="py-2" href="/terms">Terms</Link>
              <Link className="py-2" href="/safety">Safety</Link>
              <Link className="py-2" href="/blog">Blog</Link>
              <Link className="py-2" href="/about">About us</Link>
              <Link className="py-2" href="/help">Help</Link>
              <Link className="py-2" href="/contact">Contact</Link>
              <Link className="py-2" href="/sponsor">Sponsor us</Link>
            </div>
          </footer>
          </HomeOnly>
        </ThemeProvider>
      </body>
    </html>
  );
}
