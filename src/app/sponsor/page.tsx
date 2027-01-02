"use client";
import { LogIn, Mail, Megaphone, Send, UserPlus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const field = "mt-1 w-full rounded-xl border border-line bg-bg px-3 py-2";
const email = "twostranger.my@gmail.com";
type Row = { id: number; budget: string; days: number; status: string };
const labels: Record<string, string> = { new: "Waiting", contacted: "We contacted you", closed: "Closed" };

export default function Page() {
  const [db] = useState(createClient);
  const [member, setMember] = useState<boolean>();
  const [rows, setRows] = useState<Row[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const u = (await db.auth.getSession()).data.session?.user;
    setMember(!!u && !u.is_anonymous);
    if (u) setRows(((await db.from("sponsor_requests").select("id, budget, days, status").eq("user_id", u.id).order("id", { ascending: false })).data ?? []) as Row[]);
  }, [db]);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const get = (k: string) => String(f.get(k)).trim();
    setBusy(true); setNote("Sending...");
    const { error } = await db.from("sponsor_requests").insert({ name: get("name"), contact: get("contact"), budget: get("budget"), days: Number(get("days")), message: get("message") });
    setBusy(false);
    if (error) return setNote(error.message.includes("too many") ? "You already sent a request. We will contact you." : "Could not send. Please check the fields.");
    form.reset(); setNote("Request sent. We will contact you."); load();
  }

  return (
    <main className="mx-auto grid min-h-[60vh] max-w-4xl items-start gap-6 px-5 py-10 md:grid-cols-2">
      <section className="space-y-4">
        <Megaphone className="size-10 text-primary" />
        <h1 className="text-3xl font-bold">Sponsor TwoStranger</h1>
        <p className="text-muted">Tell us your budget and how long you want to run. We will contact you, agree the details and add your ad ourselves. Gambling, lending and adult ads are not accepted.</p>
        <p className="text-muted">You can also contact us directly:</p>
        <a href={`mailto:${email}?subject=Sponsorship`} className="btn"><Mail className="size-4" />{email}</a>
      </section>
      <section className="space-y-3 rounded-3xl border border-line bg-surface p-5 shadow-lg">
        {member === false && (
          <>
            <p className="font-semibold">An account is needed to send a request.</p>
            <div className="flex flex-wrap gap-2">
              <Link className="btn btn-primary" href="/register"><UserPlus className="size-4" />Create account</Link>
              <Link className="btn" href="/login"><LogIn className="size-4" />Log in</Link>
            </div>
          </>
        )}
        {member && (
          <form onSubmit={send} className="space-y-3 text-sm">
            <label className="block">Your name or company<input name="name" required minLength={2} maxLength={80} className={field} /></label>
            <label className="block">Email or WhatsApp number<input name="contact" required minLength={5} maxLength={120} className={field} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">Budget<input name="budget" required maxLength={40} placeholder="RM 200" className={field} /></label>
              <label className="block">Days<input name="days" type="number" required min={1} max={365} placeholder="30" className={field} /></label>
            </div>
            <label className="block">Anything else (optional)<textarea name="message" maxLength={600} rows={3} className={field} /></label>
            <button disabled={busy} className="btn btn-primary w-full !py-3"><Send className="size-4" />{busy ? "Please wait..." : "Send request"}</button>
          </form>
        )}
        {note && <p role="status" className="text-sm">{note}</p>}
        {rows.map((r) => <p key={r.id} className="flex justify-between border-t border-line pt-2 text-sm"><span>{r.budget}, {r.days} days</span><span className="text-muted">{labels[r.status]}</span></p>)}
      </section>
    </main>
  );
}
