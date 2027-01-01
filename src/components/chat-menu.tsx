"use client";
import { Ban, EllipsisVertical, Flag, PhoneOff, Save, UserPlus, Volume2, VolumeX } from "lucide-react";
import { useState } from "react";

type Props = {
  busy: boolean; ended: boolean; hasMessages: boolean; asked: boolean; muted: boolean;
  onFriend: () => void; onSave: () => void; onEnd: () => void; onBlock: () => void; onReport: (reason: string) => void; onSound: () => void;
};
const item = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface disabled:opacity-40";

// Everything about the current stranger lives behind the three dots.
export function ChatMenu(p: Props) {
  const [view, setView] = useState<"" | "main" | "report" | "block">("");
  const run = (task: () => void) => { setView(""); task(); };
  return (
    <div className="relative">
      <button type="button" aria-label="Stranger options" aria-expanded={!!view} className="rounded-full p-2" onClick={() => setView(view ? "" : "main")}><EllipsisVertical className="size-6" /></button>
      {view && (
        <>
          <button type="button" aria-label="Close options" className="fixed inset-0 z-40 cursor-default" onClick={() => setView("")} />
          <div className="rise absolute right-0 top-full z-50 mt-1 w-56 rounded-2xl border border-line bg-bg p-1 text-sm shadow-2xl">
            {view === "main" && <>
              <button type="button" className={item} disabled={p.busy || p.asked} onClick={() => run(p.onFriend)}><UserPlus className="size-4" />{p.asked ? "Request sent" : "Add friend"}</button>
              <button type="button" className={item} disabled={p.busy || !p.hasMessages} onClick={() => run(p.onSave)}><Save className="size-4" />Save chat</button>
              <button type="button" className={item} onClick={() => run(p.onSound)}>{p.muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}{p.muted ? "Sound is off" : "Sound is on"}</button>
              <button type="button" className={item} disabled={p.busy || p.ended} onClick={() => run(p.onEnd)}><PhoneOff className="size-4" />End chat</button>
              <button type="button" className={`${item} text-red-500`} disabled={p.busy} onClick={() => setView("block")}><Ban className="size-4" />Block</button>
              <button type="button" className={`${item} text-red-500`} disabled={p.busy} onClick={() => setView("report")}><Flag className="size-4" />Report</button>
            </>}
            {view === "block" && <>
              <p className="px-3 py-2">Block this stranger?</p>
              <button type="button" className={`${item} text-red-500`} onClick={() => run(p.onBlock)}>Yes, block</button>
              <button type="button" className={item} onClick={() => setView("main")}>Cancel</button>
            </>}
            {view === "report" && ["harassment", "spam", "threats", "inappropriate", "impersonation", "other"].map((r) => <button key={r} type="button" className={`${item} capitalize`} onClick={() => run(() => p.onReport(r))}>{r}</button>)}
          </div>
        </>
      )}
    </div>
  );
}
