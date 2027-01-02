"use client";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Setup = { id: string; qr?: string; secret?: string };

export default function Page() {
  const [db] = useState(createClient);
  const [setup, setSetup] = useState<Setup | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [note, setNote] = useState("Loading...");

  useEffect(() => {
    (async () => {
      const { data, error } = await db.auth.mfa.listFactors();
      if (error) return setNote("Please log in first.");
      const factor = data.totp[0];
      const level = (await db.auth.mfa.getAuthenticatorAssuranceLevel()).data?.currentLevel;
      if (factor && level === "aal2") setEnabled(true);
      else if (factor) setSetup({ id: factor.id });
      setNote("");
    })();
  }, [db]);

  async function start() {
    setNote("Please wait...");
    const { data: factors } = await db.auth.mfa.listFactors();
    for (const f of factors?.all ?? []) if (f.status === "unverified") await db.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await db.auth.mfa.enroll({ factorType: "totp" });
    if (error) return setNote(error.message);
    setSetup({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    setNote("");
  }

  async function verify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!setup) return;
    setNote("Checking...");
    const code = String(new FormData(e.currentTarget).get("code")).trim();
    const { error } = await db.auth.mfa.challengeAndVerify({ factorId: setup.id, code });
    if (error) return setNote("That code did not work. Try the newest code.");
    setSetup(null); setEnabled(true); setNote("");
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-md space-y-4 px-5 py-10 text-center">
      <h1 className="text-3xl font-bold">2-step login</h1>
      {enabled && <p className="rounded-2xl border border-line bg-surface p-4"><ShieldCheck className="mx-auto mb-2 size-8 text-success" />This session is verified. <Link className="btn mt-3" href="/profile"><ArrowLeft className="size-4" />Back to profile</Link></p>}
      {!enabled && !setup && !note && <button onClick={start} className="w-full rounded-full bg-primary-strong py-3 font-semibold text-white">Set up with an authenticator app</button>}
      {setup?.qr && <>
        <p>Scan this in Google Authenticator, or type the key below into the app.</p>
        <Image unoptimized src={setup.qr} alt="QR code" width={200} height={200} className="mx-auto rounded-xl bg-white p-2" />
        <p className="break-all rounded-xl border border-line p-2 text-sm">{setup.secret}</p>
      </>}
      {setup && <form onSubmit={verify} className="flex gap-2">
        <input name="code" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="6-digit code" className="min-w-0 flex-1 rounded-full border border-line bg-surface px-4 py-2" />
        <button className="rounded-full bg-primary-strong px-5 text-white">Verify</button>
      </form>}
      {note && <p role="status" className="text-muted">{note}</p>}
    </main>
  );
}
