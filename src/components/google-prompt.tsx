"use client";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { GoogleButton } from "./google-button";

type Gsi = { accounts: { id: { initialize: (o: Record<string, unknown>) => void; prompt: (cb: (n: { isSkippedMoment?: () => boolean }) => void) => void; cancel: () => void } } };
const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// Offers Google sign-in once per visit to people without an account.
export function GooglePrompt() {
  const path = usePathname();
  const [card, setCard] = useState(false);
  const quiet = ["/chat", "/login", "/register", "/start", "/reset-password"].includes(path);

  useEffect(() => {
    if (!clientId || quiet) return;
    const timer = setTimeout(async () => {
      try { if (sessionStorage.getItem("google-prompt")) return; sessionStorage.setItem("google-prompt", "1"); } catch {}
      const db = createClient();
      const user = (await db.auth.getSession()).data.session?.user;
      if (user && !user.is_anonymous) return;
      const nonce = crypto.randomUUID();
      const hash = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nonce)))].map((b) => b.toString(16).padStart(2, "0")).join("");
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.onerror = () => setCard(true);
      script.onload = () => {
        const google = (window as unknown as { google: Gsi }).google;
        google.accounts.id.initialize({
          client_id: clientId, nonce: hash, use_fedcm_for_prompt: true,
          callback: async ({ credential }: { credential: string }) => {
            const { error } = await db.auth.signInWithIdToken({ provider: "google", token: credential, nonce });
            if (error) setCard(true); else window.location.replace("/start");
          },
        });
        google.accounts.id.prompt((n) => { if (n.isSkippedMoment?.()) setCard(true); });
      };
      document.head.appendChild(script);
    }, 8000);
    return () => { clearTimeout(timer); (window as unknown as { google?: Gsi }).google?.accounts.id.cancel(); };
  }, [quiet]);

  if (!card || quiet) return null;
  return (
    <div role="dialog" aria-label="Sign in" className="rise fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-line bg-bg p-3 shadow-2xl sm:left-auto sm:w-80">
      <div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold">Save your friends and chats</p><button aria-label="Close" onClick={() => setCard(false)}><X className="size-4" /></button></div>
      <GoogleButton />
    </div>
  );
}
