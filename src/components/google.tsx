import { GoogleButton } from "./google-button";

// Shown only once the provider is switched on in Supabase.
export async function Google() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! }, next: { revalidate: 60 } }).catch(() => null);
  const on = res?.ok && (await res.json()).external?.google;
  return on ? <GoogleButton /> : null;
}
