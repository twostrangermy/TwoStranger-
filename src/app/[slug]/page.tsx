import { notFound } from "next/navigation";

const contact = "twostranger.my@gmail.com";
const pages: Record<string, { title: string; sections: [string, string][] }> = {
  "how-it-works": { title: "How it works", sections: [
    ["1. Start", "Press Start chatting, confirm you are 18 or older and continue as a guest, or log in."],
    ["2. Choose", "Pick your country, the country you want to meet, your language and an interest."],
    ["3. Matching", "The server picks a random person who is searching now and fits both people’s country choices and language. Among those who fit, someone who shares your interest is picked first. Blocked people are never matched, and you are not matched again with the same person for 30 seconds."],
    ["4. Chat", "Send text messages. Press Next for a new stranger or End to stop."],
    ["5. Keep in touch", "With an account you can save a chat. If both people had accounts when the chat started, you can add each other as friends and send private messages."],
  ] },
  safety: { title: "Safety", sections: [
    ["Protect yourself", "Never share your address, passwords, bank details or private photos. Never send money. A stranger may not be who they claim to be."],
    ["Meeting offline", "If you choose to meet, use a public place and tell someone you trust."],
    ["Block and report", "Use Block or Report in the chat menu. In an emergency contact your local police."],
  ] },
  privacy: { title: "Privacy Policy", sections: [
    ["Effective date", "31 December 2026. TwoStranger.my is for adults aged 18 and over."],
    ["What we collect", "Email and password for accounts (the password is stored in hashed form). If you sign in with Google, we receive your email, name and picture link. Profile details you enter: username, country, language, interests, what you are looking for and bio. Your age confirmation. Who was matched with whom and when. Friend requests, blocks, private messages and chats you save."],
    ["Random chats", "Our database does not store random chat messages unless you save the chat or report it. A report includes up to the last 20 messages. Your partner can copy or screenshot anything you send."],
    ["Who can see it", "Your chat partner sees your country, language, interests and what you are looking for. Your username and bio are shown only if your profile is public. Authorised administrators can see account emails, profiles and reports, and have technical access to stored data."],
    ["Service providers", "Supabase (database, sign-in, real-time) and Vercel (hosting) process data for us, including technical data such as IP addresses, and may do so outside your country. We do not sell your data. Some pages show sponsored content that we add ourselves. We count clicks on it without recording who clicked; the sponsor’s own site has its own privacy rules."],
    ["Cookies", "We use cookies to keep you signed in and browser storage to remember your theme."],
    ["Keeping and deleting", `Data is currently kept until you ask us to delete it; there is no automatic expiry yet. You can delete your account from your profile page. To access or correct your data, email ${contact}. Some safety records may be kept where the law requires.`],
    ["Contact and changes", `Questions or complaints: ${contact}. We will update this page and its date when the policy changes.`],
  ] },
  terms: { title: "Terms of Use", sections: [
    ["Eligibility", "You must be 18 or older. Age is self-declared and not verified."],
    ["Not allowed", "Harassment, threats, hate, sexual content involving minors, unwanted sexual content, scams, spam, impersonation, sharing other people’s private information, or anything illegal."],
    ["Enforcement", "We may restrict or ban accounts and may cooperate with authorities as the law requires."],
    ["Your responsibility", "Strangers are not screened or verified. Use the service at your own risk, to the extent the law allows."],
  ] },
};

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(pages).map((slug) => ({ slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: pages[slug]?.title, alternates: { canonical: `/${slug}` } };
}

export default async function Info({ params }: { params: Promise<{ slug: string }> }) {
  const page = pages[(await params).slug];
  if (!page) notFound();
  return (
    <main className="mx-auto min-h-[60vh] max-w-2xl px-5 py-10">
      <h1 className="text-3xl font-bold">{page.title}</h1>
      {page.sections.map(([h, text]) => (
        <section key={h} className="mt-6"><h2 className="font-semibold">{h}</h2><p className="mt-1 text-muted">{text}</p></section>
      ))}
    </main>
  );
}
