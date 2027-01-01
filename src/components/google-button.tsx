"use client";
import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { createClient } from "@/lib/supabase/client";

export function GoogleButton() {
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback` } });
    if (error) setBusy(false);
  }
  return <button type="button" disabled={busy} onClick={go} className="w-full rounded-lg border border-line bg-surface px-5 py-3 font-semibold disabled:opacity-60"><span className="inline-flex items-center justify-center gap-2"><FcGoogle aria-hidden className="size-5" />{busy ? "Opening Google..." : "Continue with Google"}</span></button>;
}

