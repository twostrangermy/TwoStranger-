"use client";
import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type Ad = { id: number; placement: "native" | "banner"; title: string; body: string; button: string; url: string; image_path: string; active: boolean; ends_on: string | null; clicks: number };
export const imageUrl = (path: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/sponsors/${path}`;

export function Sponsor({ placement }: { placement: Ad["placement"] }) {
  const [ad, setAd] = useState<Ad | null>(null);
  useEffect(() => {
    createClient().from("sponsors").select("*").eq("placement", placement).eq("active", true).then(({ data }) => {
      const live = ((data ?? []) as Ad[]).filter((a) => !a.ends_on || a.ends_on >= new Date().toISOString().slice(0, 10));
      setAd(live[Math.floor(Math.random() * live.length)] ?? null);
    });
  }, [placement]);
  if (!ad) return null;
  const link = { href: ad.url, target: "_blank", rel: "sponsored noopener noreferrer", onClick: () => { createClient().rpc("sponsor_click", { sponsor: ad.id }).then(); } };

  if (placement === "banner") return (
    <aside aria-label="Sponsored" className="rise flex shrink-0 items-center gap-2 border-b border-line bg-surface px-3 py-2">
      <a {...link} className="flex min-w-0 flex-1 items-center gap-3">
        <Image unoptimized src={imageUrl(ad.image_path)} alt="" width={56} height={56} className="size-12 rounded-xl object-cover" />
        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{ad.title}</span><span className="block text-[11px] text-muted">Sponsored</span></span>
        <span className="rounded-full bg-primary-strong px-3 py-1.5 text-xs font-semibold text-white">{ad.button}</span>
      </a>
      <button type="button" aria-label="Hide ad" className="p-1 text-muted" onClick={() => setAd(null)}><X className="size-4" /></button>
    </aside>
  );
  return (
    <aside aria-label="Sponsored" className="rise my-8 overflow-hidden rounded-3xl border border-line bg-surface shadow-lg md:grid md:grid-cols-2">
      <Image unoptimized src={imageUrl(ad.image_path)} alt={ad.title} width={1200} height={628} className="aspect-[1200/628] w-full object-cover" />
      <div className="flex flex-col justify-center gap-3 p-6">
        <span className="w-fit rounded-full border border-line px-2 py-0.5 text-xs text-muted">Sponsored</span>
        <h2 className="text-xl font-bold">{ad.title}</h2>
        <p className="text-muted">{ad.body}</p>
        <a {...link} className="w-fit rounded-full bg-primary-strong px-6 py-2.5 font-semibold text-white">{ad.button}</a>
      </div>
    </aside>
  );
}
