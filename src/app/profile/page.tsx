import { BadgeCheck, BookOpen, Eye, LogOut, MessageCircle, Pencil, User } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions";
import type { Search } from "@/components/form";
import { Invite } from "@/components/invite";
import { Submit } from "@/components/submit";
import { countries, flag } from "@/lib/options";
import { intents } from "@/lib/safety";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ searchParams }: Search) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  const { message } = await searchParams;
  const chips = [countries.find(([c]) => c === p?.country)?.[1], ...(p?.languages ?? []), ...(p?.interests ?? []), intents.find(([v]) => v === p?.looking_for)?.[1]].filter(Boolean);
  return (
    <main className="mx-auto min-h-[60vh] max-w-md space-y-3 px-5 py-5">
      {message && <p role="status" className="rounded-2xl bg-primary/15 p-3 text-sm">{message}</p>}
      <section className="rounded-3xl border border-line bg-surface p-4">
        <div className="flex items-center gap-3">
          {p?.avatar_url ? <Image unoptimized src={p.avatar_url} alt="" width={64} height={64} referrerPolicy="no-referrer" className="size-16 rounded-full object-cover" /> : <span className="flex size-16 items-center justify-center rounded-full bg-primary/15"><User className="size-8 text-primary" /></span>}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold">{flag(p?.country)} {p?.display_name || p?.username || "Your profile"}</h1>
            {p?.username && <p className="truncate text-sm text-muted">@{p.username}</p>}
            {p?.email_verified && <p className="text-xs text-success"><BadgeCheck className="mr-1 inline size-3" />Email verified</p>}
          </div>
          <Link href="/edit-profile" aria-label="Edit profile" className="self-start rounded-full border border-line p-2"><Pencil className="size-4" /></Link>
        </div>
        {p?.bio && <p className="mt-3 text-sm">{p.bio}</p>}
        {chips.length > 0 && <div className="mt-3 flex flex-wrap gap-1 text-xs">{chips.map((c) => <span key={c} className="rounded-full border border-line px-2 py-1">{c}</span>)}</div>}
      </section>
      <Invite />
      <div className="grid grid-cols-2 gap-2">
        <Link href="/chat" className="btn btn-primary"><MessageCircle className="size-4" />Chat</Link>
        <Link href="/saved" className="btn"><BookOpen className="size-4" />Saved chats</Link>
        {p?.username && <Link href={`/profile/${p.username}`} className="btn"><Eye className="size-4" />Public view</Link>}
        <form action={logout}><Submit className="btn w-full"><LogOut className="size-4" />Log out</Submit></form>
      </div>
      {user.is_anonymous && <p className="text-sm text-muted">Logging out of a guest account cannot be undone.</p>}
    </main>
  );
}
