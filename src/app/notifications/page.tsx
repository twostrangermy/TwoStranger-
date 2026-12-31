"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Row = { id: string; username: string | null; status: string; unread: number };

export default function Page() {
  const [db] = useState(createClient);
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    const load = () => db.rpc("friends_list").then(({ data }) => setRows(((data ?? []) as Row[]).filter((r) => r.status === "incoming" || r.unread > 0)));
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [db]);
  return (
    <main className="mx-auto min-h-[60vh] max-w-md px-5 py-10">
      <h1 className="text-3xl font-bold">Notifications</h1>
      {rows === null && <p className="mt-4 text-muted">Loading...</p>}
      {rows?.length === 0 && <p className="mt-4 text-muted">Nothing new.</p>}
      {rows?.map((r) => {
        const name = r.username ?? `User ${r.id.slice(0, 6)}`;
        return (
          <Link key={r.id} href={r.status === "incoming" ? "/friends" : `/messages/${r.id}`} className="mt-3 block rounded-lg border border-line p-3">
            {r.status === "incoming" ? `${name} sent you a friend request` : `${r.unread} new message(s) from ${name}`}
          </Link>
        );
      })}
    </main>
  );
}
