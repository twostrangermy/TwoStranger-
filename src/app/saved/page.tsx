import Link from "next/link";
import { redirect } from "next/navigation";
import { PartnerCard } from "@/components/partner-card";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Saved chats", robots: { index: false } };

export default async function Page() {
  const db = await createClient();
  if (!(await db.auth.getUser()).data.user) redirect("/login");
  const { data } = await db.from("saved_chats").select("id, created_at, partner, messages").order("id", { ascending: false }).limit(50);
  return (
    <main className="mx-auto min-h-[60vh] max-w-md space-y-3 px-5 py-8">
      <h1 className="text-3xl font-bold">Saved chats</h1>
      {!data?.length && <p className="text-muted">Nothing saved yet. Open the menu during a chat and choose Save chat.</p>}
      {data?.map((c) => (
        <Link key={c.id} href={`/saved/${c.id}`} className="block rounded-2xl border border-line bg-surface p-3">
          <PartnerCard partner={c.partner} date={c.created_at} />
          <p className="mt-2 truncate text-sm text-muted">{c.messages.length} messages · {c.messages.at(-1)?.text}</p>
        </Link>
      ))}
    </main>
  );
}
