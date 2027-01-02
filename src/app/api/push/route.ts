import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import webpush, { WebPushError } from "web-push";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

// Only real browser push services, so a made-up subscription cannot aim this server at another site.
const pushHost = /(^|\.)(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;

const body = z.object({
  title: z.string().max(60).optional(),
  body: z.string().max(240),
  url: z.string().startsWith("/").max(100).optional(),
  image: z.url().startsWith("https://").max(500).optional(),
  tag: z.string().max(40).optional(),
  subscriptions: z.array(z.object({ endpoint: z.url().startsWith("https://"), keys: z.object({ p256dh: z.string(), auth: z.string() }) })).max(50),
});

// Called only by database triggers, which hold the shared secret.
export async function POST(request: NextRequest) {
  const secret = Buffer.from(process.env.PUSH_SECRET ?? "");
  const given = Buffer.from(request.headers.get("x-push-secret") ?? "");
  if (!secret.length || secret.length !== given.length || !timingSafeEqual(secret, given)) return new NextResponse(null, { status: 401 });
  const input = body.safeParse(await request.json().catch(() => null));
  if (!input.success) return new NextResponse(null, { status: 400 });
  webpush.setVapidDetails("mailto:twostranger.my@gmail.com", process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  const { subscriptions: all, ...message } = input.data;
  const subscriptions = all.filter((s) => pushHost.test(new URL(s.endpoint).hostname));
  const results = await Promise.allSettled(subscriptions.map((s) => webpush.sendNotification(s, JSON.stringify(message), { TTL: 86400, urgency: "high" })));
  const codes = results.map((r) => (r.status === "rejected" && r.reason instanceof WebPushError ? r.reason.statusCode : 0));
  // 404 and 410 mean the device is gone for good, so forget it.
  const dead = subscriptions.filter((_, i) => codes[i] === 404 || codes[i] === 410).map((s) => s.endpoint);
  if (dead.length && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    await createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY).from("push_subscriptions").delete().in("endpoint", dead);
  }
  const sent = results.filter((r) => r.status === "fulfilled").length;
  if (sent < results.length) console.error("push failed", codes.filter(Boolean));
  return NextResponse.json({ sent });
}
