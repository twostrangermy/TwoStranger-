import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const ok = code && !(await (await createClient()).auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(ok ? (request.nextUrl.searchParams.get("next") === "reset" ? "/reset-password" : "/profile") : "/login", request.url));
}
