"use client";
import { Ban, Bookmark, Flag, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";

// Each demo plays three scenes in a loop, like a few-second video.
const demos = [
  { title: "What happens when you Block", Icon: Ban, button: "Block", message: "Send me your address now", result: "Stranger blocked. The chat ends and you will not be matched with them again.", captions: ["Someone makes you uncomfortable", "Open the menu and tap Block", "Done. You are free to find someone new"] },
  { title: "What happens when you Save", Icon: Bookmark, button: "Save chat", message: "That was a great story!", result: "Chat saved. Find it under Saved chats.", captions: ["You are enjoying a conversation", "Open the menu and tap Save", "Read it again later from Saved chats"] },
  { title: "What happens when you Report", Icon: Flag, button: "Report", message: "Send me money first", result: "Report sent. Moderators can review the recent messages.", captions: ["Something breaks the rules", "Open the menu, tap Report and pick a reason", "Our moderators take a look"] },
  { title: "What happens when you add a Friend", Icon: UserPlus, button: "Add friend", message: "Can we talk again?", result: "Friend request saved. Once accepted, you can message privately.", captions: ["You want to keep in touch", "Tap the add friend button (accounts only)", "They accept and you are friends"] },
];

export function Demos() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((n) => (n + 1) % 3), 2200);
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="py-10">
      <h2 className="text-2xl font-bold md:text-3xl">See what each button does</h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {demos.map(({ title, Icon, button, message, result, captions }) => (
          <figure key={title} className="rounded-3xl border border-line bg-surface p-4">
            <h3 className="font-semibold">{title}</h3>
            <div aria-hidden="true" className="mt-3 flex h-44 flex-col justify-between rounded-2xl border border-line p-3 text-sm">
              <p className="w-fit rounded-2xl bg-primary/15 px-3 py-2">{message}</p>
              {step === 1 && <span className="rise btn btn-primary self-center ring-4 ring-primary/30"><Icon className="size-4" />{button}</span>}
              {step === 2 && <p className="rise rounded-2xl border border-line p-2 text-center font-semibold">{result}</p>}
              <span className="flex gap-1">{[0, 1, 2].map((n) => <i key={n} className={`h-1 flex-1 rounded-full ${n <= step ? "bg-primary" : "bg-line"}`} />)}</span>
            </div>
            <figcaption className="mt-2 text-sm text-muted">{captions[step]}<span className="sr-only">. {result}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
