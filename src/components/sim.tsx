"use client";
import { EllipsisVertical, Send, SkipForward, UserPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// A scripted copy of the chat screen that plays like a short video.
export type Op =
  | ["say", string] // caption under the phone
  | ["me", string] // typed letter by letter, then sent
  | ["them", string] // typing dots, then the reply
  | ["tap", "next" | "menu" | "friend"]
  | ["sheet", string, string[], string] // title, choices, the one that gets tapped
  | ["note", string]
  | ["search"]
  | ["screen", string, string[]]; // title and rows of another page

type View = { msgs: [boolean, string][]; input: string; typing: boolean; press: string; sheet?: { title: string; items: string[]; pick: string; hit: boolean }; note: string; searching: boolean; page?: { title: string; rows: string[] }; say: string };
const blank: View = { msgs: [], input: "", typing: false, press: "", note: "", searching: false, say: "" };

export function Sim({ script, label }: { script: Op[]; label: string }) {
  const box = useRef<HTMLElement>(null);
  const [v, setV] = useState<View>(blank);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    let live = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = (ms: number) => new Promise((done) => setTimeout(done, still ? 0 : ms));
    const set = (patch: Partial<View> | ((old: View) => Partial<View>)) => { if (live) setV((old) => ({ ...old, ...(typeof patch === "function" ? patch(old) : patch) })); };
    (async () => {
      do {
        set(blank);
        for (const op of script) {
          if (!live) return;
          if (op[0] === "say") { set({ say: op[1] }); await wait(500); }
          else if (op[0] === "me") {
            const letters = Array.from(op[1]);
            for (let i = 1; i <= letters.length && live && !still; i++) { set({ input: letters.slice(0, i).join("") }); await wait(55); }
            await wait(300); set({ press: "send" }); await wait(250);
            set((o) => ({ press: "", input: "", msgs: [...o.msgs, [true, op[1]]] })); await wait(600);
          } else if (op[0] === "them") {
            set({ typing: true }); await wait(1300);
            set((o) => ({ typing: false, msgs: [...o.msgs, [false, op[1]]] })); await wait(900);
          } else if (op[0] === "tap") { set({ press: op[1] }); await wait(900); set({ press: "" }); }
          else if (op[0] === "sheet") {
            const sheet = { title: op[1], items: op[2], pick: op[3], hit: false };
            set({ sheet }); await wait(1200); set({ sheet: { ...sheet, hit: true } }); await wait(700); set({ sheet: undefined });
          } else if (op[0] === "note") { set({ note: op[1] }); await wait(1600); }
          else if (op[0] === "search") { set({ searching: true, msgs: [], note: "", page: undefined }); await wait(2600); set({ searching: false }); }
          else { set({ page: { title: op[1], rows: op[2] } }); await wait(2200); }
        }
        await wait(2500);
      } while (live && !still);
    })();
    return () => { live = false; };
  }, [seen, script]);

  const ring = (name: string) => (v.press === name ? "scale-90 ring-4 ring-primary/50" : "");
  return (
    <figure ref={box} className="mx-auto w-full max-w-xs">
      <div aria-hidden="true" className="relative flex h-[26rem] flex-col overflow-hidden rounded-[2rem] border-4 border-line bg-bg text-sm shadow-xl">
        <div className="flex items-center gap-2 border-b border-line bg-surface p-3">
          <span className="size-8 rounded-full bg-gradient-to-br from-violet-500 to-sky-500" />
          <span className="mr-auto leading-tight"><b>Stranger</b><span className="block text-xs text-success">{v.searching ? "Searching..." : v.typing ? "typing..." : "Online"}</span></span>
          <span className={`rounded-full p-1.5 transition ${ring("friend")}`}><UserPlus className="size-4" /></span>
          <span className={`rounded-full p-1.5 transition ${ring("menu")}`}><EllipsisVertical className="size-4" /></span>
        </div>
        <div className="flex flex-1 flex-col justify-end gap-2 overflow-hidden p-3">
          {v.searching ? <div className="radar m-auto scale-75"><i /><i /><i /><b /></div> : v.msgs.map(([mine, text], i) => <p key={i} className={`rise w-fit max-w-[85%] rounded-2xl px-3 py-2 ${mine ? "self-end bg-primary-strong text-white" : "border border-line bg-surface"}`}>{text}</p>)}
          {v.typing && <p className="dots w-fit rounded-2xl border border-line bg-surface px-3 py-3"><i /><i /><i /></p>}
          {v.note && <p className="rise self-center rounded-full bg-primary/15 px-3 py-1 text-center text-xs font-semibold">{v.note}</p>}
        </div>
        <div className="flex items-center gap-2 border-t border-line bg-surface p-2">
          <span className={`inline-flex items-center gap-1 rounded-full bg-primary/20 px-3 py-2 font-semibold transition ${ring("next")}`}><SkipForward className="size-4" />Next</span>
          <span className="min-w-0 flex-1 truncate rounded-full border border-line px-3 py-2">{v.input || <span className="text-muted">Type a message</span>}</span>
          <span className={`rounded-full bg-primary-strong p-2 text-white transition ${ring("send")}`}><Send className="size-4" /></span>
        </div>
        {v.sheet && (
          <div className="absolute inset-0 flex items-end bg-black/40">
            <div className="rise w-full space-y-2 rounded-t-3xl bg-surface p-4">
              <p className="text-center font-bold">{v.sheet.title}</p>
              {v.sheet.items.map((item) => <p key={item} className={`rounded-full border border-line py-2 text-center transition ${v.sheet!.hit && item === v.sheet!.pick ? "scale-95 bg-primary-strong font-semibold text-white" : ""}`}>{item}</p>)}
            </div>
          </div>
        )}
        {v.page && (
          <div className="rise absolute inset-0 space-y-2 bg-bg p-4">
            <p className="text-lg font-bold">{v.page.title}</p>
            {v.page.rows.map((row) => <p key={row} className="rounded-2xl border border-line bg-surface p-3">{row}</p>)}
          </div>
        )}
      </div>
      <figcaption className="mt-3 min-h-10 text-center text-sm font-semibold">{v.say}<span className="sr-only">{label}</span></figcaption>
    </figure>
  );
}
