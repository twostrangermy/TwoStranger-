"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Message = { id: number; sender: string; body: string; created_at: string };

function Conversation() {
  const { id } = useParams<{ id: string }>();
  const [db] = useState(createClient);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await db.from("private_messages").select("id, sender, body, created_at")
      .or(`sender.eq.${encodeURIComponent(id)},recipient.eq.${encodeURIComponent(id)}`).order("id", { ascending: false }).limit(50);
    if (error) return setError("Could not load messages.");
    setMessages(data.reverse());
    await db.from("private_messages").update({ read_at: new Date().toISOString() }).eq("sender", id).is("read_at", null);
  }, [db, id]);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const channel = db.channel(`dm:${id}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "private_messages" }, load).subscribe();
    return () => { clearTimeout(first); db.removeChannel(channel); };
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
    load();
  }

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <Link href="/friends" className="underline">Back to friends</Link>
      <div className="mt-4 h-[55vh] space-y-2 overflow-y-auto rounded-lg border border-line p-3">
        {messages.map((m) => (
          <p key={m.id} className={`w-fit max-w-[85%] break-words rounded-2xl px-3 py-2 ${m.sender !== id ? "ml-auto bg-primary-strong text-white" : "bg-surface"}`}>
            {m.body} <small className="opacity-70">{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small>
          </p>
        ))}
      </div>
      {error && <p role="status" className="mt-2">{error}</p>}
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input name="body" maxLength={500} autoComplete="off" aria-label="Message" className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3" />
        <button className="rounded-lg border border-line px-3 py-2">Send</button>
      </form>
    </main>
  );
}

export default function Page() {
  return <Suspense><Conversation /></Suspense>;
}
