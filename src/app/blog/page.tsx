import { Newspaper } from "lucide-react";
import Link from "next/link";
import { posts } from "@/lib/posts";

export const metadata = { title: "Blog: safe chat tips and guides", description: "Guides on anonymous chat safety, conversation starters and language practice from TwoStranger.my.", alternates: { canonical: "/blog" } };

export default function Page() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-2xl space-y-4 px-5 py-8">
      <h1 className="flex items-center gap-2 text-3xl font-bold"><Newspaper className="size-7 text-primary" />Blog</h1>
      {posts.map((p) => (
        <Link key={p.slug} href={`/blog/${p.slug}`} lang={p.lang} className="reveal block rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-lg font-semibold">{p.title}</h2>
          <p className="mt-1 text-muted">{p.summary}</p>
        </Link>
      ))}
    </main>
  );
}
