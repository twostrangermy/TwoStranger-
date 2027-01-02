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
  about: { title: "About us", sections: [["Who we are", "TwoStranger.my is a place for adults to meet new people through anonymous text chat, made with Malaysia and Bangladesh in mind and open worldwide."], ["What we care about", "Simple chat, control over what you share, and quick ways to block and report."]] },
  help: { title: "Help", sections: [["No match yet?", "Someone else must be searching. Set country to Worldwide and language to Any."], ["Cannot add a friend", "Both people need to be logged in before the chat starts."], ["No sound", "Tap the screen once, check the sound button and your phone volume."], ["Install the app", "Open the menu and choose Install app."], ["Change your photo", "Open My profile and tap the picture."]] },
  contact: { title: "Contact us", sections: [["Email", contact], ["When you write", "Tell us your account email and what happened. Never send your password. In an emergency contact local police."]] },
  safety: { title: "Safety", sections: [
    ["Protect yourself", "Never share your address, passwords, bank details or private photos. Never send money. A stranger may not be who they claim to be."],
    ["Meeting offline", "If you choose to meet, use a public place and tell someone you trust."],
    ["Block and report", "Use Block or Report in the chat menu. In an emergency contact your local police."],
  ] },
  privacy: { title: "Privacy Policy", sections: [
    ["Effective date", "2 January 2027. TwoStranger.my is for adults aged 18 and over."],
    ["What we collect", "Email and password for accounts (the password is stored in hashed form). If you sign in with Google, we receive your email, name and picture link. Profile details you enter: username, country, language, interests, what you are looking for, bio, name and profile photo. Your approximate country, detected from your connection (you can change it in chat preferences). If you turn on notifications, an address for your device so we can send them through your browser maker’s push service. Your age confirmation. Who was matched with whom and when. Friend requests, blocks, private messages and chats you save, including your partner’s displayed name, photo link, country and interests at that time."],
    ["Random chats", "Random chat messages pass through our server, which filters spam and limits sending. Delivery records may keep them for a few days, after which they are removed; we do not keep them longer unless you save or report the chat. A report includes up to the last 20 messages. Your partner can copy or screenshot anything you send."],
    ["Who can see it", "Your chat partner sees your country, language, interests and what you are looking for. Your name, username, photo and bio are shown in chats only if your profile is public. Photo files are reachable by anyone who has their link. Authorised administrators can see account emails, profiles and reports, and have technical access to stored data."],
    ["Service providers", "Supabase (database, sign-in, real-time) and Vercel (hosting) process data for us, including technical data such as IP addresses, and may do so outside your country. We do not sell your data. Some pages show sponsored content that we add ourselves. If you apply to sponsor, we keep your application and image with your account. We count clicks on ads without recording who clicked; the sponsor’s own site has its own privacy rules."],
    ["Notifications, invites and sponsor requests", "If you turn on notifications we store your device’s push address. While the site is open we record when you were last active, to count people online. If you use invite links we record who joined through whose link, and a link from an account with a username shows that username. Sponsor requests store the name, contact, budget and message you send."],
    ["Cookies", "Google sign-in and, only if you allow it, Google Analytics are provided by Google. We use cookies to keep you signed in and browser storage to remember your theme."],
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
        <section key={h} className="mt-6"><h2 className="font-semibold">{h}</h2><p className="mt-1 text-muted">{text === contact ? <a className="underline" href={`mailto:${contact}`}>{contact}</a> : text}</p></section>
      ))}
    </main>
  );
}
