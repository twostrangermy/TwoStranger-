"use client";
import Script from "next/script";
import { useEffect, useState } from "react";

const id = process.env.NEXT_PUBLIC_GA_ID;

// Google Analytics loads only after the visitor agrees.
export function Analytics() {
  const [choice, setChoice] = useState<string | null>("no");
  useEffect(() => { const t = setTimeout(() => setChoice(localStorage.getItem("analytics")), 0); return () => clearTimeout(t); }, []);
  if (!id) return null;
  const pick = (value: string) => { localStorage.setItem("analytics", value); setChoice(value); };
  if (choice === "yes") return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} />
      <Script id="ga">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');`}</Script>
    </>
  );
  if (choice) return null;
  return (
    <div className="fixed inset-x-3 bottom-3 z-40 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-bg p-3 text-sm shadow-xl">
      <p className="mr-auto">Allow anonymous visit statistics?</p>
      <button className="chip" onClick={() => pick("no")}>No</button>
      <button className="rounded-full bg-primary-strong px-4 py-1 text-white" onClick={() => pick("yes")}>Allow</button>
    </div>
  );
}
