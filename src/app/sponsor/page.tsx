"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Select } from "@/components/select";
import { createClient } from "@/lib/supabase/client";

const field = "w-full rounded-xl border border-line bg-surface px-3 py-2";
type Row = { id: number; title: string; status: string };

export default function Page() {
  const [db] = useState(createClient);
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [rows, setRows] = useState<Row[]>([]);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    const u = (await db.auth.getSession()).data.session?.user;
    setUser(u && !u.is_anonymous ? u.id : null);
    if (u) setRows(((await db.from("sponsor_applications").select("id, title, status").eq("user_id", u.id).order("id", { ascending: false })).data ?? []) as Row[]);
  }, [db]);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function apply(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), file = f.get("image") as File;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 1048576) return setNote("Use a JPG, PNG or WebP image under 1 MB.");
    setBusy(true); setNote("Sending...");
    const path = `applications/${user}/${crypto.randomUUID()}.${file.type.split("/")[1]}`;
    const up = await db.storage.from("sponsors").upload(path, file);
    const get = (k: string) => String(f.get(k)).trim();
    const error = up.error ?? (await db.from("sponsor_applications").insert({ placement: get("placement"), title: get("title"), body: get("body"), button: get("button") || "Learn more", url: get("url"), image_path: path })).error;
    setBusy(false);
    if (error) return setNote(error.message.includes("pending") ? "You already have 3 applications waiting." : "Could not send. The link must start with https://");
    form.reset(); setNote("Sent. An admin will review it."); load();
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-md space-y-3 px-5 py-10">
      <h1 className="text-3xl font-bold">Sponsor TwoStranger</h1>
      <p className="text-muted">Send us your ad. It appears only after approval. Gambling, lending and adult ads are not accepted.</p>
      {user === null && <p><Link className="underline" href="/login">Log in</Link> or <Link className="underline" href="/register">create an account</Link> to apply.</p>}
      {user && (
        <form onSubmit={apply} className="space-y-3">
          <Select name="placement" label="Where to show" noEmpty options={[["native", "Home page"], ["banner", "Chat pages"]]} />
          <label className="block text-sm">Image: home 1200×628, chat 600×600, under 1 MB<input type="file" name="image" required accept="image/jpeg,image/png,image/webp" className={field} /></label>
          <input name="title" required maxLength={80} placeholder="Title" aria-label="Title" className={field} />
          <input name="body" maxLength={160} placeholder="Short description" aria-label="Description" className={field} />
          <input name="button" maxLength={30} placeholder="Button text" aria-label="Button text" className={field} />
          <input name="url" type="url" required pattern="https://.*" placeholder="https://..." aria-label="Link" className={field} />
          <button disabled={busy} className="w-full rounded-full bg-primary-strong py-3 font-semibold text-white disabled:opacity-60">{busy ? "Please wait..." : "Send application"}</button>
        </form>
      )}
      {note && <p role="status">{note}</p>}
      {rows.map((r) => <p key={r.id} className="flex justify-between border-b border-line py-2"><span>{r.title}</span><span className="text-sm text-muted">{r.status}</span></p>)}
    </main>
  );
}
