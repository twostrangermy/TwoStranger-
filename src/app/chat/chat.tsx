"use client";
import { Check, Circle, LogIn, MessageCircle, Send, SkipForward, UserPlus, X } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Menu } from "@/components/menu";
import { useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { Select } from "@/components/select";
import { countries, flag, interests, languages } from "@/lib/options";
import { clock, intents, isBlocked } from "@/lib/safety";
import { play, toggleMute } from "@/lib/sound";
import { Sponsor } from "@/components/sponsor";
import { ChatSidebar } from "@/components/chat-sidebar";
import { AutoNext } from "@/components/auto-next";
import { Bubble, reactions, type Msg } from "@/components/bubble";
import { ChatMenu } from "@/components/chat-menu";
import { createClient } from "@/lib/supabase/client";
import { Invite } from "@/components/invite";
import { hasQuestion, todaysQuestion } from "@/lib/daily";
import { openers, replies } from "@/lib/quick";

type Partner = { avatar: string | null; name: string | null; bio: string | null; country: string | null; languages: string[]; interests: string[]; looking_for: string | null };
export type Me = { country?: string | null; languages?: string[]; interests?: string[]; looking_for?: string | null };
const btn = "rounded-lg border border-line px-3 py-2 disabled:opacity-40";
const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export function Chat({ me }: { me: Me }) {
  const [partner, setPartner] = useState<Partner | null>(null);
  const [db] = useState(createClient);
  const [leaving, setLeaving] = useState(false);
  // Ask before dropping a live chat, in case Next was tapped by mistake.
  const next = () => { if (state === "chatting") setLeaving(true); else search(); };
  const [state, setState] = useState<"idle" | "searching" | "chatting" | "ended">("idle");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [typing, setTyping] = useState(false);
  const [note, setNote] = useState("");
  const [needLogin, setNeedLogin] = useState(false);
  const sid = useRef("");
  const channel = useRef<RealtimeChannel | null>(null);
  const [reply, setReply] = useState("");
  const [picked, setPicked] = useState("");
  const [invite, setInvite] = useState(false);
  const inbox = useRef<RealtimeChannel | null>(null);
  const savedId = useRef<number | null>(null);
  const self = useRef("");
  const run = useRef(0);
  const sent = useRef(0);
  const [busy, setBusy] = useState(false);
  const [muted, setMuted] = useState(false);
  const [asked, setAsked] = useState(false);
  const [prefs, setPrefs] = useState<Me & { want?: string | null }>(me);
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
    if (inbox.current) { await db.removeChannel(inbox.current); inbox.current = null; }
    if (c) {
      await c.send({ type: "broadcast", event: "bye", payload: {} });
      await db.removeChannel(c);
    }
    await db.rpc("leave_chat");
  }

  async function connect(id: string, mine: number, patience = 20000) {
    await db.realtime.setAuth();
    if (mine !== run.current) return;
    let met = false;
    db.rpc("partner_info", { sid: id }).then(({ data }) => { if (mine === run.current) setPartner(data as Partner); });
    let gone: ReturnType<typeof setTimeout> | undefined;
    let lost: ReturnType<typeof setTimeout> | undefined;
    const clear = () => { clearTimeout(gone); clearTimeout(lost); clearTimeout(waiting); };
    const over = (why = "") => {
      clear();
      if (mine !== run.current) return;
      setNote(why); setState("ended");
      if (localStorage.getItem("match") === "auto") setTimeout(() => { if (mine === run.current) search(); }, 3000);
    };
    const waiting = setTimeout(() => { if (!met) over("Stranger did not connect. Press Next."); }, patience);
    const c = db.channel(`chat:${id}`, { config: { private: true, broadcast: { ack: true } } });
    channel.current = c;
    self.current = (await db.auth.getSession()).data.session?.user.id ?? "";
    // Messages arrive on a channel only the server can publish to.
    const box = db.channel(`chatmsg:${id}`, { config: { private: true } });
    inbox.current = box;
    box.on("broadcast", { event: "msg" }, ({ payload }) => {
      if (payload.from === self.current) return;
      setTyping(false);
      const got = String(payload.text).slice(0, 500);
      const text = isBlocked(got) ? "[message hidden by safety filter]" : got;
      setMessages((m) => [...m.slice(-999), { id: String(payload.mid ?? crypto.randomUUID()), mine: false, text, at: now(), quote: payload.quote && !isBlocked(String(payload.quote)) ? String(payload.quote).slice(0, 120) : undefined }]);
      play("receive");
      if (!document.hidden) c.send({ type: "broadcast", event: "seen", payload: {} });
    }).subscribe();
    c.on("broadcast", { event: "typing" }, () => {
        setTyping(true); play("typing");
        clearTimeout(typingTimer.current);
        typingTimer.current = setTimeout(() => setTyping(false), 4000);
      })
      .on("broadcast", { event: "react" }, ({ payload }) => {
        const emoji = reactions.includes(payload.emoji) ? payload.emoji : undefined;
        setMessages((m) => m.map((x) => (x.id === payload.mid ? { ...x, theirReaction: emoji } : x)));
      })
      .on("broadcast", { event: "friend" }, () => setInvite(true))
      .on("broadcast", { event: "seen" }, () => setMessages((m) => m.map((x) => (x.mine ? { ...x, seen: true } : x))))
      .on("broadcast", { event: "bye" }, () => over())
      .on("presence", { event: "sync" }, () => {
        const people = Object.keys(c.presenceState()).length;
        if (people > 1) { met = true; clearTimeout(gone); clearTimeout(waiting); setNote(""); }
        // A short network drop must not end the chat.
        else if (met) { setNote("Stranger is reconnecting..."); clearTimeout(gone); gone = setTimeout(() => over(), 8000); }
      })
      .subscribe((status) => {
        if (mine !== run.current) return clear();
        if (status === "SUBSCRIBED") { clearTimeout(lost); lost = undefined; setState("chatting"); setNote(met ? "" : "Waiting for stranger to connect..."); c.track({}); }
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          console.warn("chat channel", status);
          setNote("Reconnecting...");
          lost ??= setTimeout(() => over("Connection lost. Press Next."), 20000);
          db.from("chat_sessions").select("ended_at").eq("id", id).single().then(({ data }) => { if (data?.ended_at) over(); });
        }
      });
  }

  async function search(patience?: number) {
    setLeaving(false);
    setState("searching");
    const dropping = drop();
    const mine = run.current;
    await dropping;
    if (mine !== run.current) return;
    sid.current = "";
    savedId.current = null;
    setPartner(null);
    setAsked(false);
    setMessages([]); setNote(""); setTyping(false); setNeedLogin(false); setInvite(false); setReply(""); setPicked(""); setState("searching");
    while (mine === run.current) {
      const { data, error } = await db.rpc("find_match", filters.current);
      if (mine !== run.current) return;
      if (error) { setNote(`Cannot start: ${error.message}`); setState("idle"); return; }
      if (data) { sid.current = data; await connect(data, mine, patience); return; }
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  useEffect(() => () => {
    run.current++;
    if (channel.current) db.removeChannel(channel.current);
    db.rpc("leave_chat").then();
  }, [db]);

  // Arriving from an invite link, or from the "your friend joined" notification.
  useEffect(() => {
    const timer = setTimeout(async () => {
      const code = localStorage.getItem("invite");
      localStorage.removeItem("invite");
      if (code) {
        const { data } = await db.rpc("accept_invite", { invite: code });
        if (data) search(180000);
        else setNote("That invite cannot start a chat right now.");
      } else if (new URLSearchParams(window.location.search).has("join")) search(60000);
    }, 0);
    return () => clearTimeout(timer);
    // Runs once when the chat opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function deliver(text: string) {
    if (!text || !channel.current || clock() - sent.current < 700) return false;
    if (channel.current.state !== "joined") { setNote("Not connected yet. Your message was not sent."); return false; }
    if (isBlocked(text)) { setNote("Links, phone numbers and abusive words are not allowed."); return false; }
    sent.current = clock();
    typed.current = 0;
    const mid = crypto.randomUUID(), quote = reply || undefined;
    const { error } = await db.rpc("send_chat", { sid: sid.current, body: text, mid, quote: quote ?? null });
    if (error) { setNote(error.message.includes("slow down") ? "Too fast. Wait a few seconds." : error.message.includes("filter") ? "That message is not allowed." : "Message not sent."); return false; }
    setNote("");
    setMessages((m) => [...m, { id: mid, mine: true, text, at: now(), quote }]);
    setReply("");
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
    if (savedId.current) return setNote("Already saved. New messages are added automatically.");
    const { data, error } = await db.from("saved_chats").insert({ messages, partner }).select("id").single();
    savedId.current = data?.id ?? null;
    setNote(error ? "Could not save." : "Chat saved. Find it under Saved chats.");
  }

  async function act(kind: "friend" | "block" | "report", reason?: string) {
    if (kind === "friend" && !(await member())) return;
    const { error } = await db.rpc("partner_action", { sid: sid.current, act: kind, reason, evidence: kind === "report" ? messages.slice(-20) : null });
    if (error) return setNote(kind === "friend" ? "Create an account first, then send the request." : "Action failed.");
    if (kind === "friend") channel.current?.send({ type: "broadcast", event: "friend", payload: {} });
    if (kind === "block") { await drop(); setState("ended"); }
    setNote({ friend: "Friend request saved.", block: "Stranger blocked.", report: "Report sent." }[kind]);
  }

  async function once(task: () => Promise<unknown>) {
    if (lock.current) return;
    lock.current = true; setBusy(true);
    try { await task(); } finally { lock.current = false; setBusy(false); }
  }

  function react(m: Msg, emoji: string) {
    const next = m.myReaction === emoji ? undefined : emoji;
    setMessages((all) => all.map((x) => (x.id === m.id ? { ...x, myReaction: next } : x)));
    channel.current?.send({ type: "broadcast", event: "react", payload: { mid: m.id, emoji: next ?? null } });
    setPicked("");
  }

  // After saving, later messages in the same chat are added to the saved copy.
  useEffect(() => {
    if (savedId.current && messages.length) db.from("saved_chats").update({ messages }).eq("id", savedId.current).then();
  }, [db, messages]);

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
    setPrefs({ country: mine, want: filters.current.want_country, languages: lang ? [lang] : [], interests: interest ? [interest] : [], looking_for });
    search();
  }

  const saved = [countries.find(([v]) => v === prefs.country)?.[1], prefs.languages?.[0], prefs.interests?.[0], intents.find(([v]) => v === prefs.looking_for)?.[1]].filter(Boolean);
  const lastMine = messages.map((m) => m.mine).lastIndexOf(true);
  const language = prefs.languages?.[0];
  const last = messages.at(-1);
  // Openers before anyone writes, then answers to whatever the stranger said last.
  const suggestions = !last ? [...openers(language), ...(hasQuestion(language) ? [todaysQuestion(language)] : [])] : last.mine ? [] : replies(last.text, language, prefs.country);
  async function addFriend() {
    setAsked(true);
    await once(() => act("friend"));
  }

  return (
    <main className="fixed inset-0 z-30 flex flex-col bg-bg md:pl-72" onKeyDown={(e) => { if (e.key === "Escape" && (state === "chatting" || state === "ended")) next(); }}>
      {leaving && state === "chatting" && (
        <div role="alertdialog" aria-modal="true" aria-label="Leave this chat?" className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-6">
          <div className="w-full max-w-xs space-y-3 rounded-3xl border border-line bg-surface p-5 text-center">
            <p className="font-bold">Leave this chat?</p>
            <p className="text-sm text-muted">You will be matched with a new stranger.</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" autoFocus className="btn" onClick={() => setLeaving(false)}>Stay</button>
              <button type="button" className="btn btn-primary" onClick={() => { setLeaving(false); search(); }}><SkipForward className="size-4" />Next</button>
            </div>
          </div>
        </div>
      )}
      <ChatSidebar>
        {matched && partner && (
          <div className="rounded-2xl border border-line p-3 text-sm">
            <p className="font-semibold">{flag(partner.country)} {partner.name ?? "Stranger"}</p>
            <p className="text-muted">{[country, ...partner.languages, ...partner.interests].filter(Boolean).join(", ")}</p>
          </div>
        )}
      </ChatSidebar>
      <header className="flex items-center gap-3 border-b border-line bg-surface px-3 py-2">
        <Menu />
        <Link href="/" aria-label="Home"><Image unoptimized={!!(matched && partner?.avatar)} referrerPolicy="no-referrer" src={(matched && partner?.avatar) || "/logo.png"} alt="" width={40} height={40} className={`size-10 object-cover ${matched && partner?.avatar ? "rounded-full" : ""}`} /></Link>
        <div className="mr-auto min-w-0">
          <p className="truncate font-semibold">{matched ? `${flag(partner?.country)} ${partner?.name ?? "Stranger"}` : "TwoStranger.my"}</p>
          <p className="truncate text-xs text-muted">{state === "chatting" ? typing ? <span className="text-primary">typing...</span> : <><Circle className="mr-1 inline size-2 fill-current text-success" />Online{country ? ` from ${country}` : ""}</> : state === "ended" ? "Disconnected" : state === "searching" ? "Searching..." : "Ready to chat"}</p>
        </div>
        {matched && <>
          <button type="button" aria-label="Add friend" disabled={busy || asked} className={`rounded-full border border-line p-2 disabled:opacity-40 ${messages.length >= 8 && !asked ? "animate-pulse bg-primary-strong text-white" : ""}`} onClick={addFriend}><UserPlus className="size-5" /></button>
          <ChatMenu busy={busy} ended={state === "ended"} hasMessages={messages.length > 0} asked={asked} muted={muted}
            onFriend={addFriend} onSave={() => once(save)} onSound={() => setMuted(toggleMute())}
            onEnd={() => once(async () => { await drop(); setState("ended"); })}
            onBlock={() => once(() => act("block"))} onReport={(r) => once(() => act("report", r))} />
        </>}
      </header>
      {matched && partner && (
        <div className="flex flex-wrap gap-1 border-b border-line px-3 py-2 text-xs">
          {[...intents.filter(([v]) => v === partner.looking_for).map(([, t]) => t), ...partner.languages, ...partner.interests].map((t) => <span key={t} className="rounded-full border border-line px-2 py-1">{t}</span>)}
          {partner.bio && <p className="w-full text-muted">{partner.bio}</p>}
        </div>
      )}
      <Sponsor placement="banner" />
      <div className="flex-1 space-y-2 overflow-y-auto p-3 md:px-[max(1rem,calc((100%-48rem)/2))]">
        {state === "idle" && (
          <form className="space-y-4" onSubmit={begin}>
            <h1 className="text-2xl font-bold">Meet a stranger</h1>
            <AutoNext />
            {saved.length > 0 && <div className="flex flex-wrap gap-2">{saved.map((t) => <span key={t} className="rounded-full bg-primary/15 px-3 py-1 text-sm">{t}</span>)}</div>}
            <details open={saved.length === 0} className="rounded-2xl border border-line bg-surface p-4">
              <summary className="cursor-pointer font-semibold">Change my preferences</summary>
              <div className="mt-3 space-y-3">
                <Select name="mine" label="Your country" options={countries} value={prefs.country ?? undefined} empty="Prefer not to say" />
                <Select name="want" label="Match with country" options={countries} value={prefs.want ?? undefined} empty="Worldwide" />
                <Select name="lang" label="Language" options={languages} value={prefs.languages?.[0]} />
                <Select name="interest" label="Your interest" options={interests} value={prefs.interests?.[0]} empty="None" />
                <Select name="intent" label="Looking for" options={intents} value={prefs.looking_for ?? undefined} empty="Not sure yet" />
              </div>
            </details>
            <button className="w-full rounded-full bg-primary-strong py-3 font-semibold text-white"><MessageCircle className="mr-2 inline size-5" />Start chat</button>
            <p className="rounded-2xl bg-primary/15 p-3 text-sm"><b>Today’s question:</b> {todaysQuestion(language)}</p>
            <Invite />
          </form>
        )}
        {state === "searching" && (
          <div className="py-16 text-center">
            <Image src="/logo.png" alt="" width={80} height={80} className="mx-auto animate-pulse" />
            <p className="my-4">Finding a stranger...</p>
            <button className={btn} onClick={async () => { await drop(); setState("idle"); }}><X className="mr-1 inline size-4" />Cancel</button>
          </div>
        )}
        {matched && messages.map((m, i) => (
          <div key={m.id}>
            <Bubble m={m} open={picked === m.id && state === "chatting"} onOpen={() => setPicked(picked === m.id ? "" : m.id)}
              onReply={() => { setReply(m.text.slice(0, 120)); setPicked(""); }} onReact={(emoji) => react(m, emoji)} />
            {i === lastMine && <p className="pr-1 text-right text-xs text-muted">{m.seen ? "Seen" : "Sent"}</p>}
          </div>
        ))}
        {invite && matched && (
          <div className="rise rounded-2xl border border-primary bg-surface p-3 text-sm">
            <p className="font-semibold">{partner?.name ?? "The stranger"} sent you a friend request</p>
            <p className="mt-2 flex flex-wrap gap-2">
              <button className={btn} onClick={() => once(async () => { await act("friend"); })}><Check className="mr-1 inline size-4" />Accept</button>
              <a className={btn} href="/register" target="_blank"><UserPlus className="mr-1 inline size-4" />Sign up</a>
              <a className={btn} href="/login" target="_blank"><LogIn className="mr-1 inline size-4" />Log in</a>
            </p>
            <p className="mt-1 text-xs text-muted">No account? Sign up with email to keep this request, then press Accept.</p>
          </div>
        )}
        {typing && <p className="w-fit animate-pulse rounded-2xl bg-surface px-3 py-2 text-muted">typing •••</p>}
        <div ref={end} />
        {state === "chatting" && messages.length >= 8 && !asked && (
          <div className="rise flex items-center gap-2 rounded-2xl border border-line bg-surface p-3 text-sm"><span className="flex-1">Enjoying the chat? Send a friend request.</span><button className="rounded-full bg-primary-strong px-3 py-1.5 font-semibold text-white" onClick={addFriend}>Add friend</button><button aria-label="Not now" onClick={() => setAsked(true)}><X className="size-4" /></button></div>
        )}
        {state === "ended" && (
          <div className="rise space-y-3 py-6 text-center"><p className="text-muted">The stranger has left or the chat ended.</p><button className="inline-flex items-center gap-2 rounded-full bg-primary-strong px-7 py-3 font-semibold text-white" onClick={next}><SkipForward className="size-5" />Next stranger</button></div>
        )}
        {note && <p role="status" className="text-center text-sm text-muted">{note}</p>}
        {busy && <p role="status" className="animate-pulse text-center text-sm text-muted">Please wait...</p>}
        {needLogin && (
          <p className="rounded-lg border border-line p-3">To continue, <Link className="underline" href="/login" target="_blank">log in</Link> or <Link className="underline" href="/register" target="_blank">create an account</Link> in the new tab, then come back and press the button again.</p>
        )}
      </div>
      {state !== "idle" && (
        <footer className="bg-surface p-2 md:px-[max(1rem,calc((100%-48rem)/2))] pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {reply && (
            <div className="mb-2 flex items-center gap-2 rounded-xl border-l-4 border-primary bg-bg px-3 py-1 text-sm">
              <span className="min-w-0 flex-1 truncate text-muted">Replying to: {reply}</span>
              <button type="button" aria-label="Cancel reply" onClick={() => setReply("")}><X className="size-4" /></button>
            </div>
          )}
          {state === "chatting" && suggestions.length > 0 && (
            <div className="no-scrollbar mb-2 flex gap-2 overflow-x-auto whitespace-nowrap text-sm">
              {suggestions.map((t) => <button key={t} type="button" className={`${btn} rounded-full`} onClick={() => deliver(t)}>{t}</button>)}
            </div>
          )}
          <form onSubmit={send} className="flex gap-2">
            <button type="button" className="inline-flex items-center gap-1 rounded-full bg-primary/20 px-3 py-2 text-sm font-semibold disabled:opacity-40" disabled={state === "searching"} onClick={next}><SkipForward className="size-4" />Next</button>
            <input name="text" maxLength={500} autoComplete="off" aria-label="Message" disabled={state !== "chatting"} placeholder={state === "chatting" ? "Type a message" : state === "searching" ? "Connecting..." : "Chat ended"}
              className="min-w-0 flex-1 rounded-full border border-line bg-bg px-4 py-2 disabled:opacity-50"
              onChange={() => {
                if (clock() - typed.current < 1200) return;
                typed.current = clock();
                channel.current?.send({ type: "broadcast", event: "typing", payload: {} });
              }} />
            <button disabled={state !== "chatting"} aria-label="Send" className="rounded-full bg-primary-strong px-4 text-white disabled:opacity-40"><Send className="size-5" /></button>
          </form>
        </footer>
      )}
    </main>
  );
}
