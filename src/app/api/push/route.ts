import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import webpush from "web-push";
import { z } from "zod";

const body = z.object({
  body: z.string().max(120),
  subscriptions: z.array(z.object({ endpoint: z.url().startsWith("https://"), keys: z.object({ p256dh: z.string(), auth: z.string() }) })).max(5),
});

// Called only by database triggers, which hold the shared secret.
export async function POST(request: NextRequest) {
  const secret = Buffer.from(process.env.PUSH_SECRET ?? "");
  const given = Buffer.from(request.headers.get("x-push-secret") ?? "");
  if (!secret.length || secret.length !== given.length || !timingSafeEqual(secret, given)) return new NextResponse(null, { status: 401 });
  const input = body.safeParse(await request.json().catch(() => null));
  if (!input.success) return new NextResponse(null, { status: 400 });
  webpush.setVapidDetails("mailto:twostranger.my@gmail.com", process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
  const results = await Promise.allSettled(input.data.subscriptions.map((s) => webpush.sendNotification(s, JSON.stringify({ body: input.data.body }), { TTL: 86400 })));
  return NextResponse.json({ sent: results.filter((r) => r.status === "fulfilled").length });
}
