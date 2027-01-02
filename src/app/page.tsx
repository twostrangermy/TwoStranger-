import { OnlineCount } from "@/components/online-count";
import { CircleHelp } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Sponsor } from "@/components/sponsor";
import { HeroChat } from "@/components/hero-chat";
import { Stories } from "@/components/story";
import { Demos } from "@/components/demos";

export const metadata: Metadata = {
  title: { absolute: "Random Chat with Strangers | Anonymous Chat Malaysia & Bangladesh | TwoStranger.my" },
  description: "Free anonymous random text chat for adults 18+. Talk to strangers from Malaysia, Bangladesh and worldwide in Bangla, Malay, English and more. Guests can start without an account.",
  alternates: { canonical: "/", languages: { en: "/", bn: "/bn", ms: "/ms" } },
};

const steps = [["Enter", "Confirm you are 18+ and continue as a guest. No email needed."], ["Choose", "Pick a country, language and interest."], ["Chat", "Get matched with someone searching right now. Skip or leave any time."]];
const features = [["Random matching", "Meet someone worldwide or from a chosen country."], ["Real-time text", "Messages and typing status appear instantly."], ["Friends", "With an account, add friends and message them privately."], ["Save chats", "Keep a conversation you enjoyed."], ["Block and report", "Stop someone and tell the moderators."], ["Light and dark", "Comfortable on any phone, day or night."]];
const tips = [["Stay private", "Do not share your address, phone number, passwords or bank details."], ["Be kind", "A simple question starts a better chat than a single “hi”."], ["Trust your instinct", "If something feels wrong, press Block or Next."], ["Never send money", "A stranger asking for money is a warning sign."]];
const faqs = [["Is TwoStranger free?", "Yes, there is no charge for chatting."], ["Do I need an account?", "No. Guests can chat. An account is needed to save chats and add friends."], ["Are random chats stored?", "They pass through our server for spam filtering and may remain in delivery records for a few days. We keep them longer only if you save or report a chat."], ["How do I talk to strangers online safely?", "Do not share your address, phone number, passwords, photos you would not want copied, or bank details. Leave, block or report anyone who makes you uncomfortable."], ["Can I chat with people from Malaysia or Bangladesh?", "Yes. You can choose a country as your preference. A match depends on someone from there searching at the same time."], ["Do I need to install an app?", "No. It works in your phone browser. You can also install it to your home screen and turn on notifications."], ["Who can use TwoStranger?", "Only people aged 18 or over."], ["Can I use it in Bangla or Malay?", "You can choose Bangla, Malay, English and other languages as your matching preference. The website itself is in English."]];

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }]) }} />
      <section className="relative grid items-center gap-10 py-12 md:grid-cols-2 md:py-20">
        <div aria-hidden className="orb -left-16 top-0 bg-primary" />
        <div aria-hidden className="orb -right-10 bottom-0 bg-sky-500" />
        <div className="rise">
          <Image src="/logo.png" alt="TwoStranger.my logo" width={72} height={72} priority className="float" />
          <h1 className="mt-5 text-4xl font-bold tracking-tight md:text-6xl">Random chat with <span className="shine">strangers</span>, anonymously.</h1>
          <p className="mt-5 text-lg text-muted">Meet new people by text from Malaysia, Bangladesh and around the world. For adults 18 and over.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link href="/chat" className={cta}>Start chatting</Link>
            <Link href="/how-it-works" className="btn !px-6 !py-3"><CircleHelp className="size-4" />How it works</Link>
          </div>
          <OnlineCount />
          <p className="mt-4 flex gap-4 text-sm"><Link className="underline" href="/bn" lang="bn">বাংলা</Link><Link className="underline" href="/ms" lang="ms">Bahasa Melayu</Link></p>
        </div>
        <HeroChat />
      </section>
      <Cards title="How it works" items={steps} numbered />
      <Stories />
      <Demos />
      <Sponsor placement="native" />
      <Cards title="What you can do" items={features} />
      <Cards title="Advice for a good chat" items={tips} />
      <section className="py-12">
        <h2 className="text-2xl font-bold md:text-3xl">Questions</h2>
        {faqs.map(([q, a]) => <details key={q} className="border-b border-line py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>)}
      </section>
      <section className="reveal space-y-3 py-10 text-muted">
        <h2 className="text-2xl font-bold text-fg md:text-3xl">Anonymous chat for Malaysia, Bangladesh and the world</h2>
        <p>TwoStranger.my is a random chat website where adults meet new people through text. There is no video and guests need no account, so you decide how much to tell about yourself.</p>
        <p>People use it to practise English, Malay or Bangla, to hear how life is in another country, to pass a quiet evening, or to make a new friend. An evening chat hour invites people to come online together.</p>
        <p>Read our <Link className="underline" href="/safety">safety advice</Link>, see <Link className="underline" href="/how-it-works">how it works</Link>, or continue in <Link className="underline" href="/bn" lang="bn">বাংলা</Link> or <Link className="underline" href="/ms" lang="ms">Bahasa Melayu</Link>.</p>
      </section>
      <section className="reveal py-14 text-center">
        <h2 className="mb-6 text-2xl font-bold">Someone is a hello away</h2>
        <Link href="/chat" className={cta}>Start chatting</Link>
      </section>
    </main>
  );
}
