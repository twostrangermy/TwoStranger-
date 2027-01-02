import { ArrowLeft, BadgeCheck } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { saveProfile } from "@/app/actions";
import { Form, input, type Search } from "@/components/form";
import { Select } from "@/components/select";
import { countries, interests, languages } from "@/lib/options";
import { Submit } from "@/components/submit";
import { DeleteAccount } from "@/components/delete-account";
import { intents } from "@/lib/safety";
import { Photo } from "@/components/photo";
import { VerifyEmail } from "@/components/verify-email";
import { UsernameInput } from "@/components/username-input";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ searchParams }: Search) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return (
    <>
      <div className="mx-auto max-w-md space-y-3 px-5 pt-5 text-center">
        <p className="text-left"><Link href="/profile" className="btn"><ArrowLeft className="size-4" />Back</Link></p>
        <Photo userId={user.id} url={p?.avatar_url ?? null} canUpload={!user.is_anonymous} />
        {p?.email_verified && <p className="text-sm text-success"><BadgeCheck className="mr-1 inline size-4" />Email verified</p>}
        {user.email && !p?.email_verified && user.app_metadata.provider === "email" && <VerifyEmail email={user.email} />}
      </div>
      <Form title="Edit details" submit="Save profile" action={saveProfile} message={(await searchParams).message}>
        <label className="block">Your name<input className={input} name="display_name" maxLength={40} defaultValue={p?.display_name ?? ""} /></label>
        <UsernameInput initial={p?.username ?? ""} />
        <Select name="country" label="Country" options={countries} value={p?.country} empty="Choose" />
        <Select name="languages" label="Language" options={languages} value={p?.languages?.[0]} empty="Choose" />
        <Select name="interests" label="Interest" options={interests} value={p?.interests?.[0]} empty="Choose" />
        <Select name="looking_for" label="Looking for" options={intents} value={p?.looking_for} empty="Not sure yet" />
        <label className="block">Short bio<input className={input} name="bio" maxLength={160} defaultValue={p?.bio ?? ""} /></label>
        <label className="flex gap-2"><input type="checkbox" name="is_public" defaultChecked={p?.is_public} />Show my name, photo and bio to others</label>
      </Form>
      <DeleteAccount />
    </>
  );
}
