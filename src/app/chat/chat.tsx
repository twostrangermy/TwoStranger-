"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Select } from "@/components/select";
import { countries, languages } from "@/lib/options";
import { createClient } from "@/lib/supabase/client";

type Msg = { mine: boolean; text: string; at: string };
const btn = "rounded-lg border border-line px-3 py-2 disabled:opacity-40";
const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function Chat() {
  const [db] = useState(createClient);
  const [state, setState] = useState<"idle" | "searching" | "chatting" | "ended">("idle");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [note, setNote] = useState("");
  const [needLogin, setNeedLogin] = useState(false);
  const sid = useRef("");
  const channel = useRef<RealtimeChannel | null>(null);
  const run = useRef(0);
  const sent = useRef(0);
  const filters = useRef({ my_country: null as string | null, want_country: null as string | null, my_lang: null as string | null });

  async function drop() {
    run.current++;
    const c = channel.current;
    channel.current = null;
    if (c) {
      await c.send({ type: "broadcast", event: "bye", payload: {} });
      await db.removeChannel(c);
    }
    await db.rpc("leave_chat");
  }

  async function connect(id: string, mine: number) {
    await db.realtime.setAuth();
    if (mine !== run.current) return;
    let met = false;
    const over = () => { if (mine === run.current) setState("ended"); };
    const c = db.channel(`chat:${id}`, { config: { private: true } });
    channel.current = c;
    c.on("broadcast", { event: "msg" }, ({ payload }) => {
      setTyping(false);
      setMessages((m) => [...m, { mine: false, text: String(payload.text).slice(0, 500), at: now() }]);
    })
      .on("broadcast", { event: "typing" }, () => { setTyping(true); setTimeout(() => setTyping(false), 2000); })
      .on("broadcast", { event: "bye" }, over)
      .on("presence", { event: "sync" }, () => {
        const people = Object.keys(c.presenceState()).length;
        if (people > 1) { met = true; setNote(""); }
        else if (met) over();
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") { setState("chatting"); setNote("Waiting for stranger to connect..."); c.track({}); }
        if (status === "CHANNEL_ERROR") setNote("Connection problem. Press Next to try again.");
      });
  }

  async function search() {
    await drop();
    const mine = run.current;
    sid.current = "";
    setMessages([]); setNote(""); setTyping(false); setNeedLogin(false); setState("searching");
    while (mine === run.current) {
      const { data, error } = await db.rpc("find_match", filters.current);
      if (mine !== run.current) return;
      if (error) { setNote("Matching failed. Please try again."); setState("idle"); return; }
      if (data) { sid.current = data; await connect(data, mine); return; }
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  useEffect(() => () => {
    run.current++;
    if (channel.current) db.removeChannel(channel.current);
    db.rpc("leave_chat").then();
  }, [db]);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const text = String(new FormData(form).get("text")).trim();
    if (!text || !channel.current || Date.now() - sent.current < 700) return;
    sent.current = Date.now();
    if ((await channel.current.send({ type: "broadcast", event: "msg", payload: { text } })) !== "ok") return setNote("Message not sent.");
    setMessages((m) => [...m, { mine: true, text, at: now() }]);
    form.reset();
  }

  async function member() {
    const { data } = await db.auth.getUser();
    const ok = !!data.user && !data.user.is_anonymous;
    setNeedLogin(!ok);
    return ok;
  }

  async function save() {
    if (!(await member())) return;
    const { error } = await db.from("saved_chats").insert({ messages });
    setNote(error ? "Could not save." : "Chat saved. See it on your profile.");
  }

  async function act(kind: "friend" | "block" | "report", reason?: string) {
    if (kind === "friend" && !(await member())) return;
    const { error } = await db.rpc("partner_action", { sid: sid.current, act: kind, reason, evidence: kind === "report" ? messages.slice(-20) : null });
    if (error) return setNote(kind === "friend" ? "Both people need accounts before the chat starts." : "Action failed.");
    if (kind === "block") { await drop(); setState("ended"); }
    setNote({ friend: "Friend request saved.", block: "Stranger blocked.", report: "Report sent." }[kind]);
  }

  const matched = state === "chatting" || state === "ended";
  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      {state === "idle" && (
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const get = (k: string) => String(f.get(k)) || null;
          filters.current = { my_country: get("mine"), want_country: get("want"), my_lang: get("lang") };
          search();
        }}>
          <h1 className="text-3xl font-bold">Start a chat</h1>
          <Select name="mine" label="Your country" options={countries} empty="Prefer not to say" />
          <Select name="want" label="Match with country" options={countries} empty="Worldwide" />
          <Select name="lang" label="Language" options={languages} />
          <button className="w-full rounded-lg bg-primary-strong py-3 font-semibold text-white">Start chat</button>
        </form>
      )}
      {state === "searching" && <p className="animate-pulse py-10 text-center">Finding a stranger...</p>}
      {matched && (
        <>
          <div className="h-[50vh] space-y-2 overflow-y-auto rounded-lg border border-line p-3">
            {messages.map((m, i) => (
              <p key={i} className={`w-fit max-w-[85%] break-words rounded-2xl px-3 py-2 ${m.mine ? "ml-auto bg-primary-strong text-white" : "bg-surface"}`}>{m.text} <small className="opacity-70">{m.at}</small></p>
            ))}
            {state === "ended" && <p className="text-center text-muted">Chat ended.</p>}
          </div>
          <p className="h-6 text-sm text-muted">{typing ? "Stranger is typing..." : ""}</p>
          {state === "chatting" && (
            <form onSubmit={send} className="flex gap-2">
              <input name="text" maxLength={500} autoComplete="off" aria-label="Message" className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3"
                onChange={() => channel.current?.send({ type: "broadcast", event: "typing", payload: {} })} />
              <button className={btn}>Send</button>
            </form>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={btn} onClick={search}>Next stranger</button>
            <button className={btn} onClick={async () => { await drop(); setState("ended"); }} disabled={state === "ended"}>End chat</button>
            <button className={btn} onClick={save} disabled={!messages.length}>Save chat</button>
            <button className={btn} onClick={() => act("friend")}>Add friend</button>
            <button className={btn} onClick={() => act("block")}>Block</button>
            <select aria-label="Report" value="" className={`${btn} bg-surface`} onChange={(e) => act("report", e.target.value)}>
              <option value="" disabled>Report...</option>
              {["harassment", "spam", "threats", "inappropriate", "impersonation", "other"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
        </>
      )}
      {state === "searching" && <button className={btn} onClick={async () => { await drop(); setState("idle"); }}>Cancel</button>}
      {note && <p role="status" className="mt-4">{note}</p>}
      {needLogin && (
        <p className="mt-4 rounded-lg border border-line p-3">
          Log in to continue. It opens in a new tab so this chat stays here: {" "}
          <Link className="underline" href="/login" target="_blank">Log in</Link> or <Link className="underline" href="/register" target="_blank">create an account</Link>, then come back and press the button again.
        </p>
      )}
    </main>
  );
}
