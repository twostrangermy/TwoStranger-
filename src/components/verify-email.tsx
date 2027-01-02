"use client";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { Captcha } from "./captcha";
import { createClient } from "@/lib/supabase/client";

export function VerifyEmail({ email }: { email: string }) {
  const [note, setNote] = useState("");
  const [token, setToken] = useState<string>();
  async function send() {
    setNote("Sending...");
    const { error } = await createClient().auth.signInWithOtp({ email, options: { captchaToken: token, shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/callback?next=verify` } });
    setNote(error ? "Could not send the email. Please try later." : "Check your inbox and open the link on this phone.");
  }
  return (
    <div className="rounded-2xl border border-line bg-surface p-4 text-center">
      <button type="button" onClick={send} className="btn btn-primary"><MailCheck className="size-4" />Verify my email</button>
      <Captcha onToken={setToken} />
      {note && <p role="status" className="mt-1 text-sm text-muted">{note}</p>}
    </div>
  );
}
