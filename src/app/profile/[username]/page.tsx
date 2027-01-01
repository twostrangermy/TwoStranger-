import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { flag } from "@/lib/options";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Profile", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  if (!/^[a-z0-9_]{3,20}$/.test(username)) notFound();
  const db = await createClient();
  if (!(await db.auth.getUser()).data.user) redirect("/login");
  // Row security returns only public profiles, plus your own.
  const { data: p } = await db.from("profiles").select("display_name, username, avatar_url, country, bio, interests, languages").eq("username", username).maybeSingle();
  if (!p) notFound();
  return (
    <main className="mx-auto min-h-[60vh] max-w-md space-y-3 px-5 py-10 text-center">
      <Image unoptimized src={p.avatar_url ?? "/logo.png"} alt="" width={112} height={112} referrerPolicy="no-referrer" className="mx-auto size-28 rounded-full object-cover" />
      <h1 className="text-2xl font-bold">{flag(p.country)} {p.display_name || p.username}</h1>
      <p className="text-muted">@{p.username}</p>
      {p.bio && <p>{p.bio}</p>}
      <p className="text-sm text-muted">{[...p.languages, ...p.interests].join(", ")}</p>
    </main>
  );
}
