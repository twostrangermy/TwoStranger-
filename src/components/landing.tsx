import { MessageCircle } from "lucide-react";
import Link from "next/link";

export function Landing({ lang, title, intro, points, start }: { lang: string; title: string; intro: string; points: string[]; start: string }) {
  return (
    <main lang={lang} className="mx-auto min-h-[60vh] max-w-xl space-y-5 px-5 py-10">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-lg text-muted">{intro}</p>
      <ul className="list-disc space-y-2 pl-5">{points.map((p) => <li key={p}>{p}</li>)}</ul>
      <Link href="/chat" className="btn btn-primary !px-6 !py-3"><MessageCircle className="size-5" />{start}</Link>
    </main>
  );
}
