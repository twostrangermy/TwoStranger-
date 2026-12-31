"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function VerifyEmail({ email }: { email: string }) {
  const [note, setNote] = useState("");
  async function send() {
    setNote("Sending...");
    const { error } = await createClient().auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/callback?next=verify` } });
    setNote(error ? "Could not send the email. Please try later." : "Check your inbox and open the link on this phone.");
  }
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 text-center">
      <button type="button" onClick={send} className="font-semibold text-primary">Verify my email</button>
      {note && <p role="status" className="mt-1 text-sm text-muted">{note}</p>}
    </div>
  );
}
