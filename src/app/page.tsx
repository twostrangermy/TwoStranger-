import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const chat = [["them", "Hi! Where are you chatting from?"], ["me", "Dhaka. You?"], ["them", "Kuala Lumpur. Do you like football?"], ["me", "Love it. Did you watch last night?"]];
const steps = [["Enter", "Confirm you are 18+ and continue as a guest. No email needed."], ["Choose", "Pick a country, language and interest."], ["Chat", "Get matched with someone searching right now. Skip or leave any time."]];
const features = [["Random matching", "Meet someone worldwide or from a chosen country."], ["Real-time text", "Messages and typing status appear instantly."], ["Friends", "With an account, add friends and message them privately."], ["Save chats", "Keep a conversation you enjoyed."], ["Block and report", "Stop someone and tell the moderators."], ["Light and dark", "Comfortable on any phone, day or night."]];
const tips = [["Stay private", "Do not share your address, phone number, passwords or bank details."], ["Be kind", "A simple question starts a better chat than a single “hi”."], ["Trust your instinct", "If something feels wrong, press Block or Next."], ["Never send money", "A stranger asking for money is a warning sign."]];
const faqs = [["Is TwoStranger free?", "Yes, there is no charge for chatting."], ["Do I need an account?", "No. Guests can chat. An account is needed to save chats and add friends."], ["Are random chats stored?", "Our database does not store them unless you save or report a chat."], ["Can I use it in Bangla or Malay?", "You can choose Bangla, Malay, English and other languages as your matching preference. The website itself is in English."]];

const cta = "inline-block rounded-full bg-primary-strong px-7 py-3 font-semibold text-white transition hover:-translate-y-0.5";
const card = "reveal rounded-2xl border border-line bg-surface p-5";

function Cards({ title, items, numbered }: { title: string; items: string[][]; numbered?: boolean }) {
  return (
    <section className="py-12">
      <h2 className="text-2xl font-bold md:text-3xl">{title}</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {items.map(([h, t], i) => <div key={h} className={card}><h3 className="font-semibold">{numbered ? `${i + 1}. ` : ""}{h}</h3><p className="mt-2 text-muted">{t}</p></div>)}
      </div>
    </section>
  );
}

export default function Home() {
  const jsonLd = { "@context": "https://schema.org", "@type": "WebSite", name: "TwoStranger.my", description: "Anonymous random text chat for adults in Malaysia, Bangladesh and worldwide." };
  return (
    <main className="mx-auto max-w-5xl overflow-hidden px-5">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
        <div className="rise">
          <Image src="/logo.png" alt="TwoStranger.my logo" width={72} height={72} priority className="float" />
          <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">Random chat with strangers, anonymously.</h1>
          <p className="mt-5 text-lg text-muted">Meet new people by text from Malaysia, Bangladesh and around the world. For adults 18 and over.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/chat" className={cta}>Start chatting</Link>
            <Link href="/how-it-works" className="underline">How it works</Link>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-xs rounded-[2.5rem] border-4 border-line bg-surface p-4">
          <div className="flex items-center gap-2 border-b border-line pb-3"><Image src="/logo.png" alt="" width={32} height={32} /><p className="text-sm font-semibold">Stranger <span className="text-success">●</span></p></div>
          <div className="flex min-h-72 flex-col justify-end gap-2 py-3 text-sm">
            {chat.map(([who, text], i) => (
              <p key={text} style={{ animationDelay: `${i * 1.2 + 0.4}s` }} className={`rise w-fit max-w-[85%] rounded-2xl px-3 py-2 ${who === "me" ? "self-end bg-primary-strong text-white" : "border border-line bg-bg"}`}>{text}</p>
            ))}
            <p aria-hidden className="flex gap-1 px-2">{[0, 1, 2].map((i) => <span key={i} style={{ animationDelay: `${i * 0.15}s` }} className="size-2 animate-bounce rounded-full bg-muted motion-reduce:animate-none" />)}</p>
          </div>
          <figcaption className="text-center text-xs text-muted">Example conversation</figcaption>
        </figure>
      </section>
      <Cards title="How it works" items={steps} numbered />
      <Cards title="What you can do" items={features} />
      <Cards title="Advice for a good chat" items={tips} />
      <section className="py-12">
        <h2 className="text-2xl font-bold md:text-3xl">Questions</h2>
        {faqs.map(([q, a]) => <details key={q} className="border-b border-line py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>)}
      </section>
      <section className="reveal py-14 text-center">
        <h2 className="mb-6 text-2xl font-bold">Someone is a hello away</h2>
        <Link href="/chat" className={cta}>Start chatting</Link>
      </section>
    </main>
  );
}
