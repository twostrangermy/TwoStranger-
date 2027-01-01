import Image from "next/image";
import { countries, flag } from "@/lib/options";

export type SavedPartner = { name?: string | null; avatar?: string | null; country?: string | null; interests?: string[]; languages?: string[] } | null;

export function PartnerCard({ partner, date }: { partner: SavedPartner; date: string }) {
  const country = countries.find(([c]) => c === partner?.country)?.[1];
  return (
    <div className="flex items-center gap-3">
      <Image unoptimized src={partner?.avatar || "/logo.png"} alt="" width={48} height={48} referrerPolicy="no-referrer" className="size-12 rounded-full object-cover" />
      <div className="min-w-0">
        <p className="truncate font-semibold">{flag(partner?.country)} {partner?.name || "Stranger"}</p>
        <p className="truncate text-xs text-muted">{[country, ...(partner?.languages ?? []), ...(partner?.interests ?? [])].filter(Boolean).join(", ")}</p>
        <p className="text-xs text-muted">{new Date(date).toLocaleString("en-GB", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" })} (MY time)</p>
      </div>
    </div>
  );
}
