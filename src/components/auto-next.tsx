"use client";
import { useEffect, useState } from "react";

// Manual (default): you press Next. Auto: the next search starts when a stranger leaves.
export function AutoNext() {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(localStorage.getItem("match") === "auto"), 0); return () => clearTimeout(t); }, []);
  return (
    <label className="flex items-center justify-between gap-3 rounded-2xl border border-line p-3 text-sm">
      <span>Auto matching<span className="block text-xs text-muted">Off means manual: you press Next yourself.</span></span>
      <input type="checkbox" className="size-5" checked={on} onChange={(e) => { setOn(e.target.checked); localStorage.setItem("match", e.target.checked ? "auto" : "manual"); }} />
    </label>
  );
}
