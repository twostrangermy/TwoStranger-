import { TERMS_VERSION } from "@/lib/terms";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Chat } from "./chat";

export const metadata = { title: "Chat", robots: { index: false } };

export default async function Page() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/start");
  const [{ data }, { data: me }] = await Promise.all([
    supabase.from("user_consents").select("user_id").eq("user_id", user.id).eq("terms_version", TERMS_VERSION).limit(1),
    supabase.from("profiles").select("country, languages, interests, looking_for").eq("id", user.id).single(),
  ]);
  if (!data?.length) redirect("/start");
  // Vercel supplies an approximate country from the connection. A VPN changes it.
  const detected = (await headers()).get("x-vercel-ip-country");
  return <Chat me={{ ...me, country: detected ?? me?.country }} />;
}
