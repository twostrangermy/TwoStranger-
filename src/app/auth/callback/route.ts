import { TERMS_VERSION } from "@/lib/terms";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const db = await createClient();
  const ok = code && !(await db.auth.exchangeCodeForSession(code)).error;
  if (ok && request.nextUrl.searchParams.get("next") === "verify") await db.rpc("mark_email_verified");
  if (ok && !request.nextUrl.searchParams.get("next")) {
    const id = (await db.auth.getUser()).data.user?.id ?? "";
    const { data } = await db.from("user_consents").select("user_id").eq("user_id", id).eq("terms_version", TERMS_VERSION);
    if (!data?.length) return NextResponse.redirect(new URL("/start", request.url));
  }
  return NextResponse.redirect(new URL(ok ? (request.nextUrl.searchParams.get("next") === "reset" ? "/reset-password" : "/profile") : "/login", request.url));
}
