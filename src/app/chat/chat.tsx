"use client";
import Link from "next/link";
import Image from "next/image";
import { Menu } from "@/components/menu";
import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Select } from "@/components/select";
import { countries, interests, languages } from "@/lib/options";
import { clock, icebreakers, intents, isBlocked } from "@/lib/safety";
import { play, toggleMute } from "@/lib/sound";
import { Sponsor } from "@/components/sponsor";
import { createClient } from "@/lib/supabase/client";

type Msg = { mine: boolean; text: string; at: string; seen?: boolean };
type Partner = { name: string | null; bio: string | null; country: string | null; languages: string[]; interests: string[]; looking_for: string | null };
export type Me = { country?: string | null; languages?: string[]; interests?: string[]; looking_for?: string | null };
const btn = "rounded-lg border border-line px-3 py-2 disabled:opacity-40";
const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function Chat({ me }: { me: Me }) {
  const [partner, setPartner] = useState<Partner | null>(null);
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
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const typed = useRef(0);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [messages, typing]);
  useEffect(() => {
    const seen = () => { if (!document.hidden) channel.current?.send({ type: "broadcast", event: "seen", payload: {} }); };
    document.addEventListener("visibilitychange", seen);
    return () => document.removeEventListener("visibilitychange", seen);
  }, []);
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
    db.rpc("partner_info", { sid: id }).then(({ data }) => { if (mine === run.current) setPartner(data as Partner); });
    const over = () => { if (mine === run.current) setState("ended"); };
    const c = db.channel(`chat:${id}`, { config: { private: true } });
    channel.current = c;
    c.on("broadcast", { event: "msg" }, ({ payload }) => {
      setTyping(false);
      const got = String(payload.text).slice(0, 500);
      const text = isBlocked(got) ? "[message hidden by safety filter]" : got;
      setMessages((m) => [...m.slice(-199), { mine: false, text, at: now() }]);
      play("receive");
      if (!document.hidden) c.send({ type: "broadcast", event: "seen", payload: {} });
    })
      .on("broadcast", { event: "typing" }, () => {
        setTyping(true); play("typing");
        clearTimeout(typingTimer.current);
        typingTimer.current = setTimeout(() => setTyping(false), 2500);
      })
      .on("broadcast", { event: "seen" }, () => setMessages((m) => m.map((x) => (x.mine ? { ...x, seen: true } : x))))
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
    setPartner(null);
    setMessages([]); setNote(""); setTyping(false); setNeedLogin(false); setState("searching");
    while (mine === run.current) {
      const { data, error } = await db.rpc("find_match", filters.current);
      if (mine !== run.current) return;
      if (error) { setNote(`Cannot start: ${error.message}`); setState("idle"); return; }
      if (data) { sid.current = data; await connect(data, mine); return; }
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  useEffect(() => () => {
    run.current++;
    if (channel.current) db.removeChannel(channel.current);
    db.rpc("leave_chat").then();
  }, [db]);

  async function deliver(text: string) {
    if (!text || !channel.current || clock() - sent.current < 700) return false;
    if (isBlocked(text)) { setNote("Links, phone numbers and abusive words are not allowed."); return false; }
    sent.current = clock();
    if ((await channel.current.send({ type: "broadcast", event: "msg", payload: { text } })) !== "ok") { setNote("Message not sent."); return false; }
    setNote("");
    setMessages((m) => [...m, { mine: true, text, at: now() }]);
    play("send");
    return true;
  }

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (await deliver(String(new FormData(form).get("text")).trim())) form.reset();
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

  async function once(task: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try { await task(); } finally { lock.current = false; setBusy(false); }
  }

  const matched = state === "chatting" || state === "ended";
  const country = countries.find(([c]) => c === partner?.country)?.[1];

  async function begin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k)) || null;
    const mine = get("mine"), lang = get("lang"), interest = get("interest"), looking_for = get("intent");
    setState("searching");
    const { data } = await db.auth.getUser();
    if (data.user) await db.from("profiles").update({ country: mine, languages: lang ? [lang] : [], interests: interest ? [interest] : [], looking_for }).eq("id", data.user.id);
    filters.current = { my_country: mine, want_country: get("want"), my_lang: lang };
    search();
  }

  return (
    <main className="fixed inset-0 z-30 mx-auto flex max-w-lg flex-col bg-bg">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-3 py-2">
        <Link href="/" aria-label="Home"><Image src="/logo.png" alt="" width={40} height={40} /></Link>
        <div className="mr-auto min-w-0">
          <p className="truncate font-semibold">{matched ? partner?.name ?? "Stranger" : "TwoStranger.my"}</p>
          <p className="truncate text-xs text-muted">{state === "chatting" ? <><span className="text-success">●</span> Online{country ? ` from ${country}` : ""}</> : state === "ended" ? "Disconnected" : state === "searching" ? "Searching..." : "Ready to chat"}</p>
        </div>
        <button type="button" aria-label="Sound on or off" className="p-2 text-xs text-muted" onClick={() => setNote(toggleMute() ? "Sound off" : "Sound on")}>Sound</button>
        <Menu />
      </header>
      {matched && partner && (
        <div className="flex flex-wrap gap-1 border-b border-line px-3 py-2 text-xs">
          {[...intents.filter(([v]) => v === partner.looking_for).map(([, t]) => t), ...partner.languages, ...partner.interests].map((t) => <span key={t} className="rounded-full border border-line px-2 py-1">{t}</span>)}
          {partner.bio && <p className="w-full text-muted">{partner.bio}</p>}
        </div>
      )}
      <Sponsor placement="banner" />
      <div className="flex-1 space-y-2 overflow-y-auto p-3">
        {state === "idle" && (
          <form className="space-y-4" onSubmit={begin}>
            <h1 className="text-2xl font-bold">Meet a stranger</h1>
            <Select name="mine" label="Your country" options={countries} value={me.country ?? undefined} empty="Prefer not to say" />
            <Select name="want" label="Match with country" options={countries} empty="Worldwide" />
            <Select name="lang" label="Language" options={languages} value={me.languages?.[0]} />
            <Select name="interest" label="Your interest" options={interests} value={me.interests?.[0]} empty="None" />
            <Select name="intent" label="Looking for" options={intents} value={me.looking_for ?? undefined} empty="Not sure yet" />
            <button className="w-full rounded-full bg-primary-strong py-3 font-semibold text-white">Start chat</button>
          </form>
        )}
        {state === "searching" && (
          <div className="py-16 text-center">
            <Image src="/logo.png" alt="" width={96} height={96} className="mx-auto animate-pulse" />
            <p className="my-4">Finding a stranger...</p>
            <button className={btn} onClick={async () => { await drop(); setState("idle"); }}>Cancel</button>
          </div>
        )}
        {matched && messages.map((m, i) => (
          <p key={i} className={`w-fit max-w-[85%] break-words rounded-2xl px-3 py-2 ${m.mine ? "ml-auto rounded-br-sm bg-primary-strong text-white" : "rounded-bl-sm bg-surface"}`}>{m.text} <small className="opacity-70">{m.at}{m.mine && (m.seen ? " ✓✓ Seen" : " ✓")}</small></p>
        ))}
        {typing && <p className="w-fit animate-pulse rounded-2xl bg-surface px-3 py-2 text-muted">typing •••</p>}
        <div ref={end} />
        {state === "ended" && <p className="text-center text-muted">Chat ended.</p>}
        {note && <p role="status" className="text-center text-sm text-muted">{note}</p>}
        {busy && <p role="status" className="animate-pulse text-center text-sm text-muted">Please wait...</p>}
        {needLogin && (
          <p className="rounded-lg border border-line p-3">To continue, <Link className="underline" href="/login" target="_blank">log in</Link> or <Link className="underline" href="/register" target="_blank">create an account</Link> in the new tab, then come back and press the button again.</p>
        )}
      </div>
      {matched && (
        <footer className="border-t border-line bg-surface p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          
          <div className="mb-2 flex gap-2 overflow-x-auto whitespace-nowrap text-sm">
            <button className={btn} onClick={search}>Next</button>
            <button className={btn} onClick={() => once(async () => { await drop(); setState("ended"); })} disabled={busy || state === "ended"}>End</button>
            <button className={btn} onClick={() => once(save)} disabled={busy || !messages.length}>Save</button>
            <button className={btn} disabled={busy} onClick={() => once(() => act("friend"))}>Add friend</button>
            <button className={btn} disabled={busy} onClick={() => once(() => act("block"))}>Block</button>
            <select aria-label="Report" value="" className={`${btn} bg-surface`} onChange={(e) => act("report", e.target.value)}>
              <option value="" disabled>Report</option>
              {["harassment", "spam", "threats", "inappropriate", "impersonation", "other"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          {state === "chatting" && !messages.some((m) => m.mine) && (
            <div className="mb-2 flex gap-2 overflow-x-auto whitespace-nowrap text-sm">
              {icebreakers.map((t) => <button key={t} type="button" className={`${btn} rounded-full`} onClick={() => deliver(t)}>{t}</button>)}
            </div>
          )}
          {state === "chatting" && (
            <form onSubmit={send} className="flex gap-2">
              <input name="text" maxLength={500} autoComplete="off" aria-label="Message" placeholder="Type a message" className="min-w-0 flex-1 rounded-full border border-line bg-bg px-4 py-2"
                onChange={() => {
                if (clock() - typed.current < 2000) return;
                typed.current = clock();
                channel.current?.send({ type: "broadcast", event: "typing", payload: {} });
              }} />
              <button className="rounded-full bg-primary-strong px-4 text-white">Send</button>
            </form>
          )}
        </footer>
      )}
    </main>
  );
}
