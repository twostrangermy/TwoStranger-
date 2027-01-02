"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { countries } from "@/lib/options";
import { createClient } from "@/lib/supabase/client";

type Sent = { id: number; title: string; body: string; audience: string; devices: number; created: string };
const field = "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm";
const card = "rounded-xl border border-line bg-surface p-4 shadow-sm";
const audiences = [["all", "Everyone"], ["registered", "Registered users"], ["guests", "Guests"], ["country", "One country"], ["user", "One user"]];

// Phone photos are large, so shrink them to a JPEG before uploading.
async function shrink(file: File) {
  const photo = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);
  canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), "image/jpeg", 0.8));
}

export function Broadcasts({ users }: { users: { id: string; label: string }[] }) {
  const [db] = useState(createClient);
  const [audience, setAudience] = useState("all");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [info, setInfo] = useState<{ devices: number; sent: Sent[] }>({ devices: 0, sent: [] });
  const [daily, setDaily] = useState(false);
  useEffect(() => { db.rpc("admin_daily_hour").then(({ data }) => setDaily(!!data)); }, [db]);
  const load = useCallback(async () => {
    const { data } = await db.rpc("admin_broadcasts");
    if (data) setInfo(data);
  }, [db]);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  function pick(next: File | null) {
    if (preview) URL.revokeObjectURL(preview);
    setFile(next);
    setPreview(next ? URL.createObjectURL(next) : "");
  }

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const target = String(f.get("target") ?? "") || null;
    if (!window.confirm(`Send this notification to: ${audiences.find(([v]) => v === audience)![1]}?`)) return;
    setBusy(true); setNote("Sending...");
    try {
      let image: string | null = null;
      if (file) {
        const path = `${crypto.randomUUID()}.jpg`;
        const { error } = await db.storage.from("broadcasts").upload(path, await shrink(file), { contentType: "image/jpeg" });
        if (error) return setNote("Image upload failed.");
        image = db.storage.from("broadcasts").getPublicUrl(path).data.publicUrl;
      }
      const { data, error } = await db.rpc("admin_broadcast", { title: f.get("title"), body: f.get("body"), image, audience, target });
      if (error) return setNote(error.message);
      setNote(`Sent to ${data} device(s).`);
      form.reset(); pick(null); setAudience("all"); load();
    } catch {
      setNote("Could not read that image. Try another photo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <form className={`${card} space-y-3`} onSubmit={send}>
        <h2 className="font-semibold">Send a notification</h2>
        <p className="text-sm text-muted">{info.devices} device(s) have notifications turned on.</p>
        <label className="flex gap-2 text-sm"><input type="checkbox" checked={daily} onChange={async (e) => { const { data, error } = await db.rpc("admin_daily_hour", { turn: e.target.checked }); if (!error) setDaily(!!data); }} />Daily chat hour alert (9 PM Malaysia, 7 PM Bangladesh)</label>
        <input name="title" required maxLength={60} placeholder="Title" aria-label="Title" className={field} />
        <textarea name="body" required maxLength={240} rows={3} placeholder="Description" aria-label="Description" className={field} />
        <label className="block text-sm">Picture (optional)<input type="file" accept="image/*" className={`${field} mt-1`} onChange={(e) => pick(e.target.files?.[0] ?? null)} /></label>
        {preview && <Image unoptimized src={preview} alt="Selected picture" width={600} height={300} className="h-auto max-h-48 w-full rounded-lg object-contain" />}
        <select aria-label="Send to" className={field} value={audience} onChange={(e) => setAudience(e.target.value)}>{audiences.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        {audience === "country" && <select name="target" required aria-label="Country" className={field}>{countries.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>}
        {audience === "user" && <select name="target" required aria-label="User" className={field}>{users.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}</select>}
        <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-sm text-white disabled:opacity-50">{busy ? "Sending..." : "Send notification"}</button>
        {note && <p role="status" className="text-sm">{note}</p>}
      </form>
      <div className={card}>
        <h2 className="mb-2 font-semibold">Sent</h2>
        {!info.sent.length && <p className="text-sm text-muted">Nothing sent yet.</p>}
        {info.sent.map((s) => <div key={s.id} className="border-t border-line py-2 text-sm"><p className="font-medium">{s.title}</p><p className="text-muted">{s.body}</p><p className="text-xs text-muted">{s.created.slice(0, 10)} · {s.audience} · {s.devices} device(s)</p></div>)}
      </div>
    </div>
  );
}
