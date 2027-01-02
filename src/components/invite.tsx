"use client";
import { Award, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const levels = [[20, "Star inviter"], [5, "Connector"], [1, "Inviter"]] as const;

export function Invite() {
  const [info, setInfo] = useState<{ code: string; count: number } | null>(null);
  const [note, setNote] = useState("");
  const [name, setName] = useState("");
  useEffect(() => {
    const db = createClient();
    db.rpc("my_invite").then(({ data }) => setInfo(data));
    db.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      const { data } = await db.from("profiles").select("username").eq("id", session.user.id).maybeSingle();
      setName(data?.username ?? "");
    });
  }, []);
  if (!info) return null;
  const badge = levels.find(([min]) => info.count >= min)?.[1];
  async function share() {
    const url = `${window.location.origin}/${name ? encodeURIComponent(name) : "i"}/${info!.code}`;
    if (navigator.share) await navigator.share({ title: "Chat with me on TwoStranger.my", url }).catch(() => {});
    else await navigator.clipboard.writeText(url).then(() => setNote("Link copied."), () => setNote(url));
  }
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span>Friends invited: <b>{info.count}</b></span>
        {badge && <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-1 text-xs font-semibold"><Award className="size-3" />{badge}</span>}
      </div>
      <button type="button" className="btn btn-primary mt-2 w-full" onClick={share}><Link2 className="size-4" />Invite a friend to chat</button>
      {note && <p role="status" className="mt-1 break-all text-muted">{note}</p>}
    </div>
  );
}
