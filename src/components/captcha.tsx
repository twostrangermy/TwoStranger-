"use client";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type Turnstile = { render: (el: HTMLElement, options: Record<string, unknown>) => string; remove: (id: string) => void };
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

// Renders nothing until a Cloudflare site key is configured. The widget adds a
// hidden "cf-turnstile-response" field to the surrounding form.
export function Captcha({ onToken }: { onToken?: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const api = (window as unknown as { turnstile?: Turnstile }).turnstile;
    if (!ready || !api || !box.current) return;
    const id = api.render(box.current, { sitekey: siteKey, callback: onToken });
    return () => api.remove(id);
  }, [ready, onToken]);
  if (!siteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setReady(true)} />
      <div ref={box} />
    </>
  );
}
