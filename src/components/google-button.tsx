"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function GoogleButton() {
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true);
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback` } });
    if (error) setBusy(false);
  }
  return <button type="button" disabled={busy} onClick={go} className="w-full rounded-lg border border-line bg-surface px-5 py-3 font-semibold disabled:opacity-60">{busy ? "Opening Google..." : "Continue with Google"}</button>;
}

