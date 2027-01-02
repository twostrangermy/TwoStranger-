import { posts, type Post } from "@/lib/posts";
import { createClient } from "@/lib/supabase/server";

type Row = { slug: string; title: string; summary: string; body: string; lang: string; image: string | null; created_at: string };

// "## " starts a new heading; everything below it belongs to that heading.
const toSections = (body: string) => body.split(/^(?=## )/m).filter((part) => part.trim()).map((part): [string, string] => {
  const [first, ...rest] = part.split("\n");
  return first.startsWith("## ") ? [first.slice(3).trim(), rest.join("\n").trim()] : ["", part.trim()];
});

// Posts written in the admin panel come first, then the built-in ones.
export async function allPosts(): Promise<Post[]> {
  const db = await createClient();
  const { data } = await db.from("blog_posts").select("*").order("id", { ascending: false });
  return [...((data ?? []) as Row[]).map((r) => ({ slug: r.slug, title: r.title, summary: r.summary, date: r.created_at.slice(0, 10), lang: r.lang, image: r.image ?? undefined, sections: toSections(r.body) })), ...posts];
}
