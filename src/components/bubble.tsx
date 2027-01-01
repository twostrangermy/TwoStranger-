"use client";
import { Reply } from "lucide-react";
import { useRef, useState } from "react";

export const reactions = ["❤️", "😂", "👍", "😮", "😢", "🙏"];
export type Msg = { id: string; mine: boolean; text: string; at: string; seen?: boolean; quote?: string; myReaction?: string; theirReaction?: string };

// Swipe right to reply; tap for reactions.
export function Bubble({ m, open, onOpen, onReply, onReact }: { m: Msg; open: boolean; onOpen: () => void; onReply: () => void; onReact: (emoji: string) => void }) {
  const start = useRef<{ x: number; y: number } | null>(null);
  const [dx, setDx] = useState(0);
  const move = (e: React.PointerEvent) => {
    if (!start.current) return;
    const x = e.clientX - start.current.x;
    if (x > 0 && x > Math.abs(e.clientY - start.current.y)) setDx(Math.min(x, 80));
  };
  const end = () => { if (dx > 50) onReply(); start.current = null; setDx(0); };
  const shown = [m.myReaction, m.theirReaction].filter(Boolean).join("");
  return (
    <div className={`relative ${m.mine ? "text-right" : ""}`}>
      {dx > 20 && <Reply aria-hidden className="absolute left-1 top-2 size-5 text-primary" />}
      <div role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => { if (e.key === "Enter") onOpen(); }}
        onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
        style={{ transform: `translateX(${dx}px)` }}
        className={`inline-block max-w-[85%] touch-pan-y select-none break-words rounded-2xl px-3 py-2 text-left ${m.mine ? "rounded-br-sm bg-primary-strong text-white" : "rounded-bl-sm bg-surface"}`}>
        {m.quote && <span className="mb-1 block border-l-2 border-current pl-2 text-xs opacity-70">{m.quote}</span>}
        {m.text} <small className="opacity-70">{m.at}</small>
      </div>
      {shown && <div className="-mt-1 px-2 text-sm">{shown}</div>}
      {open && (
        <div className={`rise mt-1 inline-flex gap-1 rounded-full border border-line bg-bg p-1 shadow-lg`}>
          {reactions.map((r) => <button key={r} type="button" aria-label={`React ${r}`} className={`rounded-full px-1.5 text-lg ${m.myReaction === r ? "bg-primary/20" : ""}`} onClick={() => onReact(r)}>{r}</button>)}
          <button type="button" aria-label="Reply" className="rounded-full px-2" onClick={onReply}><Reply className="size-4" /></button>
        </div>
      )}
    </div>
  );
}
