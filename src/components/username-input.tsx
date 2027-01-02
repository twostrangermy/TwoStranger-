"use client";
import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { input } from "./form";

export function UsernameInput({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  const [result, setResult] = useState<{ name: string; free: boolean } | null>(null);
  const valid = /^[a-z0-9_]{3,20}$/.test(value);
  useEffect(() => {
    if (!valid || value === initial) return;
    const timer = setTimeout(async () => {
      const { data, error } = await createClient().rpc("username_available", { name: value });
      if (!error) setResult({ name: value, free: data === true });
    }, 400);
    return () => clearTimeout(timer);
  }, [value, valid, initial]);
  const checked = result?.name === value ? result : null;
  const taken = checked?.free === false;
  return (
    <label className="block">Username
      <input className={input} name="username" value={value} maxLength={20} autoCapitalize="none" autoComplete="off" aria-invalid={taken}
        ref={(el) => el?.setCustomValidity(taken ? "This username is not available" : "")}
        onChange={(e) => setValue(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))} />
      {value && value !== initial && <span role="status" className={`text-sm ${checked?.free ? "text-success" : "text-muted"} ${taken ? "!text-red-500" : ""}`}>
        {!valid ? "Use 3 to 20 letters, numbers or _" : !checked ? "Checking..." : checked.free ? <><Check className="mr-1 inline size-4" />Available</> : <><X className="mr-1 inline size-4" />Not available</>}
      </span>}
    </label>
  );
}
