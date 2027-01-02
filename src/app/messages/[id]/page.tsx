"use client";
import { ArrowLeft, Circle, Send } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";
import { Sponsor } from "@/components/sponsor";
import { createClient } from "@/lib/supabase/client";

type Message = { id: number; sender: string; body: string; created_at: string; read_at: string | null };

function Conversation() {
  const { id } = useParams<{ id: string }>();
  const [db] = useState(createClient);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(false);
  const [typing, setTyping] = useState(false);
  const room = useRef<ReturnType<typeof db.channel> | null>(null);
  const typed = useRef(0);

  const load = useCallback(async () => {
    const { data, error } = await db.from("private_messages").select("id, sender, body, created_at, read_at")
      .or(`sender.eq.${encodeURIComponent(id)},recipient.eq.${encodeURIComponent(id)}`).order("id", { ascending: false }).limit(50);
    if (error) return setError("Could not load messages.");
    setMessages(data.reverse());
    await db.from("private_messages").update({ read_at: new Date().toISOString() }).eq("sender", id).is("read_at", null);
  }, [db, id]);

  useEffect(() => {
    let off = false, timer: ReturnType<typeof setTimeout>;
    const first = setTimeout(load, 0);
    (async () => {
      const me = (await db.auth.getUser()).data.user?.id;
      await db.realtime.setAuth();
      if (off || !me) return;
      const c = db.channel(`dm:${[me, id].sort().join(":")}`, { config: { private: true, presence: { key: me } } });
      room.current = c;
      c.on("postgres_changes", { event: "*", schema: "public", table: "private_messages" }, (change) => {
        if (change.eventType === "INSERT" && change.new.sender === id) play("receive");
        load();
      })
        .on("presence", { event: "sync" }, () => setOnline(id in c.presenceState()))
        .on("broadcast", { event: "typing" }, () => {
          setTyping(true); play("typing");
          clearTimeout(timer);
          timer = setTimeout(() => setTyping(false), 4000);
        })
        .subscribe((status) => { if (status === "SUBSCRIBED") c.track({}); });
    })();
    return () => { off = true; clearTimeout(first); clearTimeout(timer); if (room.current) db.removeChannel(room.current); };
  }, [db, id, load]);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = String(new FormData(form).get("body")).trim();
    if (!body) return;
    const { error } = await db.from("private_messages").insert({ recipient: id, body });
    if (error) return setError("Not sent. You must be friends, send no links and not send too fast.");
    setError("");
    form.reset();
    play("send");
    load();
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <Sponsor placement="banner" />
      <Link href="/friends" className="btn"><ArrowLeft className="size-4" />Back to friends</Link>
      <p className="mt-3 text-sm text-muted">{online ? <><Circle className="mr-1 inline size-2 fill-current text-success" />Online in this chat</> : "Not in this chat right now"}</p>
      <div className="mt-2 h-[55vh] space-y-2 overflow-y-auto rounded-lg border border-line p-3">
        {messages.map((m) => (
          <p key={m.id} className={`w-fit max-w-[85%] break-words rounded-2xl px-3 py-2 ${m.sender !== id ? "ml-auto bg-primary-strong text-white" : "bg-surface"}`}>
            {m.body} <small className="opacity-70">{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
            {m === [...messages].reverse().find((x) => x.sender !== id) && <span className="block text-right text-xs opacity-70">{m.read_at ? "Seen" : "Sent"}</span>}
          </p>
        ))}
        {typing && <p className="animate-pulse text-sm text-muted">typing •••</p>}
      </div>
      {error && <p role="status" className="mt-2">{error}</p>}
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input name="body" maxLength={500} autoComplete="off" aria-label="Message" onChange={(e) => {
          if (e.timeStamp - typed.current < 1200) return;
          typed.current = e.timeStamp;
          room.current?.send({ type: "broadcast", event: "typing", payload: {} });
        }} className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3" />
        <button aria-label="Send" className="btn btn-primary"><Send className="size-5" /></button>
      </form>
    </main>
  );
}

export default function Page() {
  return <Suspense><Conversation /></Suspense>;
}
