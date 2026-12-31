import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Chat } from "./chat";

export const metadata = { title: "Chat", robots: { index: false } };

export default async function Page() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/start");
  const { data } = await supabase.from("user_consents").select("user_id").eq("user_id", user.id).limit(1);
  if (!data?.length) redirect("/start");
  const { data: me } = await supabase.from("profiles").select("country, languages, interests, looking_for").eq("id", user.id).single();
  // Vercel supplies an approximate country from the connection. A VPN changes it.
  const detected = (await headers()).get("x-vercel-ip-country");
  return <Chat me={{ ...me, country: detected ?? me?.country }} />;
}
