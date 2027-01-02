"use client";
import Image from "next/image";
import { useEffect, useState } from "react";

const chat = ["Hi! Where are you from?", "Dhaka 🇧🇩 You?", "Kuala Lumpur 🇲🇾 Like football?", "Love it Did you watch last night?"];

export function HeroChat() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((s) => (s + 1) % (chat.length * 2 + 4)), 900);
    return () => clearInterval(timer);
  }, []);
  const shown = Math.min(chat.length, Math.floor(step / 2));
  return (
    <figure className="float relative mx-auto w-full max-w-xs rounded-[2.5rem] border-4 border-line bg-surface p-4 shadow-2xl shadow-primary/30">
      <div className="flex items-center gap-2 border-b border-line pb-3">
        <Image src="/logo.png" alt="" width={32} height={32} />
        <p className="text-sm font-semibold">{step === 0 ? "Finding a stranger..." : "Stranger"} <span aria-hidden="true" className="inline-block size-2 animate-pulse rounded-full bg-success" /></p>
      </div>
      <div className="flex h-72 flex-col justify-end gap-2 py-3 text-sm">
        {chat.slice(0, shown).map((text, i) => (
          <p key={text} className={`rise w-fit max-w-[85%] rounded-2xl px-3 py-2 ${i % 2 ? "self-end rounded-br-sm bg-primary-strong text-white" : "rounded-bl-sm border border-line bg-bg"}`}>{text}</p>
        ))}
        {step > 0 && shown < chat.length && <p aria-hidden className={`flex gap-1 p-2 ${shown % 2 ? "self-end" : ""}`}>{[0, 1, 2].map((i) => <span key={i} style={{ animationDelay: `${i * 0.15}s` }} className="size-2 animate-bounce rounded-full bg-muted" />)}</p>}
      </div>
      <figcaption className="text-center text-xs text-muted">Example conversation</figcaption>
    </figure>
  );
}
