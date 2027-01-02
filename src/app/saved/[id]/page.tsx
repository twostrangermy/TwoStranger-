import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PartnerCard } from "@/components/partner-card";
import { DeleteSaved } from "@/components/saved";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Saved chat", robots: { index: false } };
type Line = { mine: boolean; text: string; at: string; quote?: string };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) notFound();
  const db = await createClient();
  if (!(await db.auth.getUser()).data.user) redirect("/login");
  // Row security only returns your own saved chats.
  const { data: c } = await db.from("saved_chats").select("id, created_at, partner, messages").eq("id", id).maybeSingle();
  if (!c) notFound();
  return (
    <main className="mx-auto min-h-[60vh] max-w-lg space-y-3 px-4 py-6">
      <div className="flex justify-between"><Link href="/saved" className="btn"><ArrowLeft className="size-4" />Back</Link><DeleteSaved id={c.id} /></div>
      <div className="rounded-2xl border border-line bg-surface p-3"><PartnerCard partner={c.partner} date={c.created_at} /></div>
      {(c.messages as Line[]).map((m, i) => (
        <div key={i} className={m.mine ? "text-right" : ""}>
          <div className={`inline-block max-w-[85%] break-words rounded-2xl px-3 py-2 text-left ${m.mine ? "rounded-br-sm bg-primary-strong text-white" : "rounded-bl-sm bg-surface"}`}>
            {m.quote && <span className="mb-1 block border-l-2 border-current pl-2 text-xs opacity-70">{m.quote}</span>}
            {m.text} <small className="opacity-70">{m.at}</small>
          </div>
        </div>
      ))}
    </main>
  );
}
