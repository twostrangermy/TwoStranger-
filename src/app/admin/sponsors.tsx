"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Select } from "@/components/select";
import { imageUrl, type Ad } from "@/components/sponsor";
import { createClient } from "@/lib/supabase/client";

const field = "w-full rounded-lg border border-line bg-surface px-3 py-2";
const small = "rounded-lg border border-line px-2 py-1 text-sm";

type Request = { id: number; name: string; contact: string; budget: string; days: number; message: string; status: string };

export function Sponsors() {
  const [db] = useState(createClient);
  const [ads, setAds] = useState<Ad[]>([]);
  const [busy, setBusy] = useState(false);
  const [requests, setRequests] = useState<Request[]>([]);
  const [note, setNote] = useState("");
  const [preview, setPreview] = useState("");
  const load = useCallback(async () => {
    const { data } = await db.from("sponsors").select("*").order("id", { ascending: false });
    setAds((data ?? []) as Ad[]);
    setRequests(((await db.from("sponsor_requests").select("*").order("id", { ascending: false }).limit(50)).data ?? []) as Request[]);
  }, [db]);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), file = f.get("image") as File;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 1048576) return setNote("Use a JPG, PNG or WebP image under 1 MB.");
    setBusy(true); setNote("Uploading...");
    const path = `${crypto.randomUUID()}.${file.type.split("/")[1]}`;
    const up = await db.storage.from("sponsors").upload(path, file);
    if (up.error) { setBusy(false); return setNote("Upload failed."); }
    const get = (k: string) => String(f.get(k)).trim();
    const { error } = await db.from("sponsors").insert({ placement: get("placement"), title: get("title"), body: get("body"), button: get("button") || "Learn more", url: get("url"), image_path: path, ends_on: get("ends_on") || null });
    if (error) await db.storage.from("sponsors").remove([path]);
    else { form.reset(); setPreview(""); await load(); }
    setBusy(false); setNote(error ? "Could not save. The link must start with https://" : "Sponsor is live.");
  }

  async function answer(id: number, status: string | null) {
    if (!status && !window.confirm("Delete this request?")) return;
    const table = db.from("sponsor_requests");
    const { error } = await (status ? table.update({ status }).eq("id", id) : table.delete().eq("id", id));
    setNote(error ? "Could not update." : "Updated.");
    await load();
  }

  async function edit(e: React.FormEvent<HTMLFormElement>, id: number) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), get = (k: string) => String(f.get(k)).trim();
    setBusy(true);
    const { error } = await db.from("sponsors").update({ title: get("title"), body: get("body"), button: get("button"), url: get("url"), ends_on: get("ends_on") || null, placement: get("placement") }).eq("id", id);
    setNote(error ? "Could not save changes." : "Saved.");
    await load(); setBusy(false);
  }

  async function change(ad: Ad, remove: boolean) {
    if (remove && !window.confirm("Delete this sponsor?")) return;
    setBusy(true);
    if (remove) { await db.from("sponsors").delete().eq("id", ad.id); await db.storage.from("sponsors").remove([ad.image_path]); }
    else await db.from("sponsors").update({ active: !ad.active }).eq("id", ad.id);
    await load(); setBusy(false);
  }

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Sponsors</h2>
      <p className="text-sm text-muted">Home (native) image: 1200 × 628 px. Chat banner image: 600 × 600 px square. JPG, PNG or WebP, under 1 MB.</p>
      <form onSubmit={add} className="space-y-2">
        <Select name="placement" label="Where to show" noEmpty options={[["native", "Home page (native)"], ["banner", "Chat pages (banner)"]]} />
        <input type="file" name="image" required accept="image/jpeg,image/png,image/webp" className={field} onChange={(e) => setPreview(e.target.files?.[0] ? URL.createObjectURL(e.target.files[0]) : "")} />
        {preview && <Image unoptimized src={preview} alt="Preview" width={300} height={200} className="h-32 w-auto rounded-lg" />}
        <input name="title" required maxLength={80} placeholder="Title" className={field} />
        <input name="body" maxLength={160} placeholder="Short description (home page only)" className={field} />
        <input name="button" maxLength={30} placeholder="Button text, e.g. Shop now" className={field} />
        <input name="url" type="url" required pattern="https://.*" placeholder="https://..." className={field} />
        <label className="block text-sm">End date (optional)<input name="ends_on" type="date" className={field} /></label>
        <button disabled={busy} className="rounded-lg bg-primary-strong px-4 py-2 font-semibold text-white disabled:opacity-60">{busy ? "Please wait..." : "Add sponsor"}</button>
      </form>
      {note && <p role="status">{note}</p>}
      {requests.length > 0 && <h3 className="font-semibold">Sponsor requests</h3>}
      {requests.map((r) => (
        <div key={r.id} className="space-y-2 rounded-2xl border border-line p-3 text-sm">
          <p className="break-words"><b>{r.name}</b> ({r.status})<br />Contact: {r.contact}<br />Budget: {r.budget}, {r.days} days</p>
          {r.message && <p className="break-words text-muted">{r.message}</p>}
          <button className={small} onClick={() => answer(r.id, "contacted")}>Contacted</button>{" "}
          <button className={small} onClick={() => answer(r.id, "closed")}>Close</button>{" "}
          <button className={small} onClick={() => answer(r.id, null)}>Delete</button>
        </div>
      ))}
      {ads.map((ad) => (
        <div key={ad.id} className="flex flex-wrap items-center gap-2 border-b border-line py-2">
          <Image unoptimized src={imageUrl(ad.image_path)} alt="" width={48} height={48} className="size-12 rounded-lg object-cover" />
          <p className="mr-auto">{ad.title}<small className="block text-muted">{ad.placement}, {ad.clicks} clicks{ad.ends_on && `, ends ${ad.ends_on}`}</small></p>
          <button disabled={busy} className={small} onClick={() => change(ad, false)}>{ad.active ? "Pause" : "Resume"}</button>
          <button disabled={busy} className={small} onClick={() => change(ad, true)}>Delete</button>
          <details className="w-full"><summary className="cursor-pointer text-sm">Edit ({ad.active ? "active" : "paused"})</summary>
            <form onSubmit={(e) => edit(e, ad.id)} className="mt-2 space-y-2">
              {(["title", "body", "button", "url"] as const).map((k) => <input key={k} name={k} aria-label={k} defaultValue={ad[k]} required={k !== "body"} className={field} />)}
              <input name="ends_on" type="date" aria-label="End date" defaultValue={ad.ends_on ?? ""} className={field} />
              <select name="placement" aria-label="Placement" defaultValue={ad.placement} className={field}><option value="native">Home page</option><option value="banner">Chat banner</option></select>
              <button disabled={busy} className={small}>Save changes</button>
            </form>
          </details>
        </div>
      ))}
    </section>
  );
}
