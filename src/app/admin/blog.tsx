"use client";
import { Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { shrink } from "@/lib/shrink";
import { createClient } from "@/lib/supabase/client";

type Row = { id: number; slug: string; title: string; summary: string; body: string; lang: string; image: string | null };
const field = "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm";
const card = "rounded-xl border border-line bg-surface p-4 shadow-sm";

export function Blog() {
  const [db] = useState(createClient);
  const [rows, setRows] = useState<Row[]>([]);
  const [editing, setEditing] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const load = useCallback(async () => {
    const { data } = await db.from("blog_posts").select("*").order("id", { ascending: false });
    setRows(data ?? []);
  }, [db]);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const file = f.get("photo") as File;
    setBusy(true); setNote("Saving...");
    try {
      let image = editing?.image ?? null;
      if (file.size) {
        const path = `${crypto.randomUUID()}.jpg`;
        const { error } = await db.storage.from("broadcasts").upload(path, await shrink(file), { contentType: "image/jpeg" });
        if (error) return setNote("Image upload failed.");
        image = db.storage.from("broadcasts").getPublicUrl(path).data.publicUrl;
      }
      const title = String(f.get("title")).trim();
      const post = { title, summary: f.get("summary"), body: f.get("body"), lang: f.get("lang"), image };
      const words = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
      const { error } = editing
        ? await db.from("blog_posts").update(post).eq("id", editing.id)
        : await db.from("blog_posts").insert({ ...post, slug: `${words || "post"}-${crypto.randomUUID().slice(0, 4)}` });
      if (error) return setNote("Could not save. The text needs at least 20 characters.");
      setNote(editing ? "Post updated." : "Post published.");
      form.reset(); setEditing(null); load();
    } catch {
      setNote("Could not read that image. Try another photo.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this post? This cannot be undone.")) return;
    const { error } = await db.from("blog_posts").delete().eq("id", id);
    setNote(error ? "Could not delete." : "Post deleted.");
    if (editing?.id === id) setEditing(null);
    load();
  }

  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <form key={editing?.id ?? "new"} className={`${card} space-y-3`} onSubmit={save}>
        <h2 className="font-semibold">{editing ? "Edit post" : "Write a blog post"}</h2>
        <input name="title" required minLength={3} maxLength={120} defaultValue={editing?.title} placeholder="Title" aria-label="Title" className={field} />
        <input name="summary" required minLength={3} maxLength={200} defaultValue={editing?.summary} placeholder="Short summary (shown in Google)" aria-label="Summary" className={field} />
        <textarea name="body" required minLength={20} maxLength={20000} rows={10} defaultValue={editing?.body} placeholder={"Write here.\n\n## A heading\nText under the heading."} aria-label="Post text" className={field} />
        <select name="lang" aria-label="Language" defaultValue={editing?.lang ?? "en"} className={field}><option value="en">English</option><option value="bn">বাংলা</option><option value="ms">Bahasa Melayu</option></select>
        <label className="block text-sm">Picture (optional)<input name="photo" type="file" accept="image/*" className={`${field} mt-1`} /></label>
        <div className="flex gap-2">
          <button disabled={busy} className="btn btn-primary">{busy ? "Saving..." : editing ? "Save changes" : "Publish"}</button>
          {editing && <button type="button" className="btn" onClick={() => setEditing(null)}>Cancel</button>}
        </div>
        {note && <p role="status" className="text-sm">{note}</p>}
      </form>
      <div className={card}>
        <h2 className="mb-2 font-semibold">Your posts</h2>
        {!rows.length && <p className="text-sm text-muted">No posts yet.</p>}
        {rows.map((r) => (
          <div key={r.id} className="flex items-center gap-2 border-t border-line py-2 text-sm">
            <a href={`/blog/${r.slug}`} target="_blank" className="min-w-0 flex-1 truncate font-medium">{r.title}</a>
            <button type="button" aria-label="Edit" className="btn" onClick={() => setEditing(r)}><Pencil className="size-4" /></button>
            <button type="button" aria-label="Delete" className="btn" onClick={() => remove(r.id)}><Trash2 className="size-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
