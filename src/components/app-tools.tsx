"use client";
import { BellRing, Download, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { play } from "@/lib/sound";
import { createClient } from "@/lib/supabase/client";

type InstallEvent = Event & { prompt: () => Promise<void> };
let installEvent: InstallEvent | null = null;
const item = "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-surface active:scale-95";
const badge = "rounded-xl bg-primary/15 p-2 text-primary";

// Registers this device for push. Safe to call again: it also repairs an outdated registration.
async function enablePush() {
  const registration = await navigator.serviceWorker.ready;
  const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;
  let subscription = await registration.pushManager.getSubscription();
  const used = subscription?.options.applicationServerKey;
  if (used && btoa(String.fromCharCode(...new Uint8Array(used))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") !== key) {
    await subscription?.unsubscribe();
    subscription = null;
  }
  subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const { endpoint, keys } = subscription.toJSON();
  return (await createClient().rpc("save_push", { endpoint, p256dh: keys?.p256dh, auth: keys?.auth })).error;
}

export function Background() {
  const [ask, setAsk] = useState(false);
  const [failed, setFailed] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const keep = (e: Event) => { e.preventDefault(); installEvent = e as InstallEvent; };
    window.addEventListener("beforeinstallprompt", keep);
    navigator.serviceWorker?.register("/sw.js");
    const db = createClient();
    db.from("app_settings").select("announcement").single().then(({ data }) => setNotice(data?.announcement ?? ""));
    let last: number | null = null;
    let synced = "";
    const check = async () => {
      const user = (await db.auth.getSession()).data.session?.user;
      if (!user) {
        // Logged out: this device must stop receiving the previous account's alerts.
        synced = "";
        setAsk(false);
        await (await navigator.serviceWorker?.getRegistration())?.pushManager.getSubscription().then((s) => s?.unsubscribe());
        return;
      }
      if (!document.hidden) db.rpc("heartbeat").then();
      if (window.Notification && "PushManager" in window) {
        setAsk(Notification.permission === "default" && !localStorage.getItem("push-later"));
        if (Notification.permission === "granted" && synced !== user.id) {
          synced = user.id;
          enablePush().then((error) => { if (error) synced = ""; }).catch(() => { synced = ""; });
        }
      }
      if (user.is_anonymous) return;
      const { data } = await db.rpc("friends_list");
      const count = ((data ?? []) as { status: string; unread: number }[]).reduce((n, r) => n + Number(r.unread) + (r.status === "incoming" ? 1 : 0), 0);
      if (last !== null && count > last) {
        play("receive");
        if (window.Notification?.permission === "granted") (await navigator.serviceWorker.ready).showNotification("TwoStranger.my", { body: "You have a new message or friend request.", icon: "/icon.png", badge: "/badge.png", data: "/notifications", tag: "ts" });
      }
      last = count;
    };
    check();
    const timer = setInterval(check, 20000);
    return () => { clearInterval(timer); window.removeEventListener("beforeinstallprompt", keep); };
  }, []);
  async function allow() {
    try {
      if ((await Notification.requestPermission()) !== "granted" || !(await enablePush())) return setAsk(false);
      setFailed("Could not turn on. Please try again.");
    } catch {
      setFailed("Could not turn on notifications on this device.");
    }
  }
  function later() {
    localStorage.setItem("push-later", "1");
    setAsk(false);
  }
  return (
    <>
      {notice && <p role="status" className="bg-primary-strong px-4 py-2 text-center text-sm text-white">{notice}</p>}
      {ask && (
        <div role="region" aria-label="Notifications" className="fixed inset-x-3 top-3 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-primary bg-surface p-3 text-sm shadow-xl">
          <BellRing className="size-5 shrink-0 text-primary" />
          <span className="flex-1">{failed || "Get notified about new messages, even when the app is closed."}</span>
          <button className="rounded-full bg-primary-strong px-3 py-1.5 font-semibold text-white" onClick={allow}>Turn on</button>
          <button className="text-muted" onClick={later}>Later</button>
        </div>
      )}
    </>
  );
}

export function AppActions() {
  const [note, setNote] = useState("");
  async function install() {
    if (!installEvent) return setNote("Open your browser menu and choose “Add to Home screen”. On iPhone, use Share in Safari.");
    await installEvent.prompt();
    installEvent = null;
  }
  async function notify() {
    if (!window.Notification) return setNote("This browser does not support notifications.");
    if ((await Notification.requestPermission()) !== "granted") return setNote("Notifications are blocked in your browser settings.");
    try {
      const error = await enablePush();
      setNote(error ? "Start a chat or log in first, then try again." : "Notifications are on, even when the app is closed.");
    } catch {
      setNote("Could not turn on notifications on this device.");
    }
  }
  async function share() {
    const data = { title: "TwoStranger.my", url: window.location.origin };
    if (navigator.share) await navigator.share(data).catch(() => {});
    else { await navigator.clipboard.writeText(data.url); setNote("Link copied."); }
  }
  return (
    <div className="flex flex-col" onClick={(e) => e.stopPropagation()}>
      <button className={item} onClick={install}><span className={badge}><Download className="size-4" /></span>Install app</button>
      <button className={item} onClick={notify}><span className={badge}><BellRing className="size-4" /></span>Turn on notifications</button>
      <button className={item} onClick={share}><span className={badge}><Share2 className="size-4" /></span>Share with friends</button>
      {note && <p role="status" className="px-3 text-sm text-muted">{note}</p>}
    </div>
  );
}
