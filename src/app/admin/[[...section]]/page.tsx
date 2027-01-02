import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Dashboard, type Data } from "../dashboard";
import { sections } from "../sections";

export const metadata = { title: "Admin", robots: { index: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ section?: string[] }>; searchParams: Promise<{ q?: string }> }) {
  const section = (await params).section?.join("/") ?? "overview";
  if (!sections.some(([key]) => key === section)) notFound();
  const db = await createClient();
  const { data, error } = await db.rpc("admin_data");
  if (error) {
    const level = (await db.auth.mfa.getAuthenticatorAssuranceLevel()).data;
    if (level?.currentLevel === "aal1" && level.nextLevel === "aal2") redirect("/security");
    notFound();
  }
  const email = (await db.auth.getUser()).data.user?.email ?? "Admin";
  return <Dashboard data={data as Data} section={section} email={email} query={(await searchParams).q ?? ""} today={new Date().toISOString()} />;
}
