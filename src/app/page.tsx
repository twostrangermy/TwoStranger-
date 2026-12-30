import Link from "next/link";

const steps = [
  ["Enter as a guest", "Confirm you are 18 or older. No email needed."],
  ["Get matched", "Choose worldwide or a country and language, then start."],
  ["Chat, skip or leave", "Move to the next stranger or end the chat at any time."],
];
const features = [
  ["Text only", "No voice or video calls in the first version."],
  ["Your choice of match", "Country, language and interest preferences."],
  ["Optional account", "Keep a profile, add friends and send private messages."],
  ["Report and block", "Flag abuse and stop a person from reaching you."],
];
const faqs = [
  ["Is it anonymous?", "Strangers do not see your real identity unless you share it. The service still handles some technical data, so it is not untraceable."],
  ["Are chats saved?", "The plan is not to store random chats by default. Reported messages may be kept for moderators."],
  ["Can I lose a guest account?", "Yes. If you clear your browser data or lose the session, it may not be recoverable."],
  ["Is age verified?", "No. You confirm that you are 18 or older. That is not identity verification."],
];
const button = "rounded-lg px-5 py-3 font-semibold";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5">
      <section className="grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">Talk to someone you have never met.</h1>
          <p className="mt-5 text-lg text-muted">Anonymous text chat with strangers in Malaysia, Bangladesh and around the world. For adults only.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/start" className={`${button} bg-primary-strong text-white`}>Start chatting</Link>
            <Link href="/register" className={`${button} border border-line`}>Create an account</Link>
          </div>
          <p className="mt-4 text-sm text-muted">Chat is still being built and is not open yet.</p>
        </div>
        <figure className="space-y-3">
          <p className="w-fit max-w-[80%] rounded-2xl rounded-bl-sm border border-line bg-surface px-4 py-3">Hi! What time is it where you are?</p>
          <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-sm bg-primary-strong px-4 py-3 text-white">Late. I should be asleep.</p>
          <p className="w-fit max-w-[80%] rounded-2xl rounded-bl-sm border border-line bg-surface px-4 py-3">Same. So what is keeping you up?</p>
          <figcaption className="text-sm text-muted">An example conversation</figcaption>
        </figure>
      </section>

      <section className="border-t border-line py-14">
        <h2 className="text-2xl font-bold">How it will work</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map(([title, text], i) => (
            <li key={title}><h3 className="font-semibold">{i + 1}. {title}</h3><p className="mt-1 text-muted">{text}</p></li>
          ))}
        </ol>
      </section>

      <section className="border-t border-line py-14">
        <h2 className="text-2xl font-bold">Planned features</h2>
        <dl className="mt-6 grid gap-6 sm:grid-cols-2">
          {features.map(([title, text]) => (
            <div key={title}><dt className="font-semibold">{title}</dt><dd className="mt-1 text-muted">{text}</dd></div>
          ))}
        </dl>
      </section>

      <section className="border-t border-line py-14">
        <h2 className="text-2xl font-bold">Stay safe</h2>
        <p className="mt-4 max-w-2xl text-muted">Never share your address, passwords, bank details or private photos. Leave any chat that makes you uncomfortable.</p>
      </section>

      <section className="border-t border-line py-14">
        <h2 className="text-2xl font-bold">Questions</h2>
        {faqs.map(([q, a]) => (
          <details key={q} className="border-b border-line py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-muted">{a}</p></details>
        ))}
      </section>
    </main>
  );
}
