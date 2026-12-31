"use client";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { flag } from "@/lib/options";

type Props = { name: string; label: string; options: string[][]; value?: string | null; empty?: string; noEmpty?: boolean; icon?: React.ReactNode; onPick?: (value: string) => void };

export function Select({ name, label, options, value, empty = "Any", noEmpty, icon, onPick }: Props) {
  const all = noEmpty ? options : [["", empty], ...options];
  const [current, setCurrent] = useState(value ?? all[0][0]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  const show = ([v, text]: string[]) => (flag(v) ? `${flag(v)} ${text}` : text);
  const shown = all.filter(([, text]) => text.toLowerCase().includes(query.toLowerCase()));

  return (
    <div ref={box} className="relative">
      {!icon && <span className="block">{label}</span>}
      <input type="hidden" name={name} value={current} />
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => { setQuery(""); setOpen(!open); }}
        className={icon ? "rounded-full border border-line px-3 py-2" : "mt-1 flex w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3 py-2 text-left text-sm text-black"}>
        {icon ?? <><span className="truncate">{show(all.find(([v]) => v === current) ?? all[0])}</span><ChevronDown className={`size-4 transition ${open ? "rotate-180" : ""}`} /></>}
      </button>
      {open && (
        <div className={`rise absolute z-40 rounded-2xl border border-slate-200 bg-white p-2 text-black shadow-xl ${icon ? "bottom-full right-0 mb-2 w-60" : "left-0 right-0 mt-1"}`}>
          {all.length > 12 && <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} placeholder="Search..." aria-label="Search" className="mb-2 w-full rounded-lg border border-slate-300 px-2 py-1.5 text-sm" />}
          <div className="grid max-h-56 grid-cols-2 gap-1 overflow-y-auto overscroll-contain">
            {shown.map((o) => (
              <button key={o[0]} type="button" aria-pressed={current === o[0]} onClick={() => { setCurrent(o[0]); setOpen(false); onPick?.(o[0]); }}
                className={`flex items-center justify-between gap-1 rounded-lg border px-2 py-1.5 text-left text-xs ${current === o[0] && !onPick ? "border-violet-500 bg-violet-50 font-semibold" : "border-slate-200"}`}>
                <span className="truncate">{show(o)}</span>{current === o[0] && !onPick && <Check className="size-3 shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
