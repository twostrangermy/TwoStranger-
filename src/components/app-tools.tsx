"use client";
import { BellRing, Download, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { play } from "@/lib/sound";
import { createClient } from "@/lib/supabase/client";

type InstallEvent = Event & { prompt: () => Promise<void> };
let installEvent: InstallEvent | null = null;
const item = "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-surface active:scale-95";
const badge = "rounded-xl bg-primary/15 p-2 text-primary";

export function Background() {
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const keep = (e: Event) => { e.preventDefault(); installEvent = e as InstallEvent; };
    window.addEventListener("beforeinstallprompt", keep);
    navigator.serviceWorker?.register("/sw.js");
    const db = createClient();
    db.from("app_settings").select("announcement").single().then(({ data }) => setNotice(data?.announcement ?? ""));
    let last: number | null = null;
    const check = async () => {
      const user = (await db.auth.getSession()).data.session?.user;
      if (!user || user.is_anonymous) {
        // Logged out: this device must stop receiving the previous account's alerts.
        await (await navigator.serviceWorker?.getRegistration())?.pushManager.getSubscription().then((s) => s?.unsubscribe());
        return;
      }
      const { data } = await db.rpc("friends_list");
      const count = ((data ?? []) as { status: string; unread: number }[]).reduce((n, r) => n + Number(r.unread) + (r.status === "incoming" ? 1 : 0), 0);
      if (last !== null && count > last) {
        play("receive");
        if (window.Notification?.permission === "granted") (await navigator.serviceWorker.ready).showNotification("TwoStranger.my", { body: "You have a new message or friend request.", icon: "/icon.png", data: "/notifications", tag: "ts" });
      }
      last = count;
    };
    check();
    const timer = setInterval(check, 20000);
    return () => { clearInterval(timer); window.removeEventListener("beforeinstallprompt", keep); };
  }, []);
  return notice ? <p role="status" className="bg-primary-strong px-4 py-2 text-center text-sm text-white">{notice}</p> : null;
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
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY });
      const { endpoint, keys } = subscription.toJSON();
      const { error } = await createClient().rpc("save_push", { endpoint, p256dh: keys?.p256dh, auth: keys?.auth });
      setNote(error ? "Log in to an account to get notifications." : "Notifications are on, even when the app is closed.");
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
