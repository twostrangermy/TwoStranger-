"use client";
import { Check, MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Sponsor } from "@/components/sponsor";
import { createClient } from "@/lib/supabase/client";

type Friend = { id: string; username: string | null; status: "friend" | "incoming" | "outgoing"; unread: number };
const btn = "btn";

export default function Page() {
  const [db] = useState(createClient);
  const [busy, setBusy] = useState("");
  const [list, setList] = useState<Friend[] | null>(null);
  const load = useCallback(async () => {
    const { data } = await db.rpc("friends_list");
    setList((data as Friend[]) ?? []);
  }, [db]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 10000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [load]);

  async function act(other: string, kind: "accept" | "remove") {
    setBusy(other);
    await db.rpc("friend_action", { other, act: kind });
    await load();
    setBusy("");
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-md px-5 py-10">
      <Sponsor placement="banner" />
      <h1 className="text-3xl font-bold">Friends</h1>
      {list === null && <p className="mt-4 text-muted">Loading...</p>}
      {list?.length === 0 && <p className="mt-4 text-muted">No friends yet. Log in, start a chat and press Add friend.</p>}
      <ul className="mt-4 divide-y divide-line">
        {list?.map((f) => (
          <li key={f.id} className="flex flex-wrap items-center gap-2 py-3">
            <span className="mr-auto">{f.username ?? `User ${f.id.slice(0, 6)}`}{busy === f.id && " (working...)"}</span>
            {f.status === "friend" && <Link className={btn} href={`/messages/${f.id}`}><MessageCircle className="size-4" />Message{f.unread > 0 ? ` (${f.unread} new)` : ""}</Link>}
            {f.status === "incoming" && <button disabled={busy === f.id} className={`${btn} disabled:opacity-50`} onClick={() => act(f.id, "accept")}><Check className="size-4" />Accept</button>}
            {f.status === "outgoing" && <span className="text-sm text-muted">Request sent</span>}
            <button disabled={busy === f.id} className={`${btn} disabled:opacity-50`} onClick={() => act(f.id, "remove")}><X className="size-4" />{f.status === "incoming" ? "Reject" : f.status === "outgoing" ? "Cancel" : "Remove"}</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
