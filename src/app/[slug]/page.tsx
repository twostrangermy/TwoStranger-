import { notFound } from "next/navigation";

const pages: Record<string, [string, string]> = {
  chat: ["Chat", "Random chat is not open yet."],
  safety: ["Safety", "Do not share your address, passwords, bank details or private photos. Full safety guidance is still being written."],
  privacy: ["Privacy", "The privacy policy has not been written yet. It must be published before launch."],
  terms: ["Terms", "The terms of use have not been written yet. They must be published before launch."],
};

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(pages).map((slug) => ({ slug }));

export default async function Placeholder({ params }: { params: Promise<{ slug: string }> }) {
  const page = pages[(await params).slug];
  if (!page) notFound();
  return (
    <main className="mx-auto min-h-[60vh] max-w-2xl px-5 py-16">
      <h1 className="text-3xl font-bold">{page[0]}</h1>
      <p className="mt-4 text-muted">{page[1]}</p>
    </main>
  );
}
