import { ArrowLeft, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allPosts } from "@/lib/blog";

type Props = { params: Promise<{ post: string }> };
const find = async ({ params }: Props) => {
  const { post } = await params;
  return (await allPosts()).find((p) => p.slug === post);
};

export async function generateMetadata(props: Props) {
  const p = await find(props);
  return p ? { title: p.title, description: p.summary, alternates: { canonical: `/blog/${p.slug}` } } : {};
}

export default async function Page(props: Props) {
  const p = await find(props);
  if (!p) notFound();
  const jsonLd = { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.summary, datePublished: p.date, image: p.image, inLanguage: p.lang ?? "en" };
  return (
    <main lang={p.lang} className="mx-auto min-h-[60vh] max-w-2xl space-y-5 px-5 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Link href="/blog" className="btn"><ArrowLeft className="size-4" />Blog</Link>
      <h1 className="text-3xl font-bold">{p.title}</h1>
      {p.image && <Image unoptimized src={p.image} alt={p.title} width={1200} height={600} className="h-auto w-full rounded-2xl" />}
      {p.sections.map(([h, t]) => <section key={h + t.slice(0, 20)}>{h && <h2 className="text-xl font-semibold">{h}</h2>}<p className="mt-2 whitespace-pre-line text-muted">{t}</p></section>)}
      <Link href="/chat" className="btn btn-primary !px-6 !py-3"><MessageCircle className="size-5" />Start chatting</Link>
    </main>
  );
}
