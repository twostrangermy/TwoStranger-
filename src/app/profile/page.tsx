import Link from "next/link";
import { redirect } from "next/navigation";
import { logout, saveProfile } from "@/app/actions";
import { Form, input, type Search } from "@/components/form";
import { Select } from "@/components/select";
import { countries, interests, languages } from "@/lib/options";
import { Submit } from "@/components/submit";
import { DeleteAccount } from "@/components/delete-account";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ searchParams }: Search) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  const { data: saved } = await supabase.from("saved_chats").select("id, created_at, messages").eq("user_id", user.id).order("id", { ascending: false }).limit(10);
  return (
    <>
      <Form title="Your profile" submit="Save profile" action={saveProfile} message={(await searchParams).message}>
        <label className="block">Username (optional)<input className={input} name="username" defaultValue={p?.username ?? ""} /></label>
        <Select name="country" label="Country" options={countries} value={p?.country} empty="Choose" />
        <Select name="languages" label="Language" options={languages} value={p?.languages?.[0]} empty="Choose" />
        <Select name="interests" label="Interest" options={interests} value={p?.interests?.[0]} empty="Choose" />
        <label className="block">Short bio<input className={input} name="bio" maxLength={160} defaultValue={p?.bio ?? ""} /></label>
        <label className="flex gap-2"><input type="checkbox" name="is_public" defaultChecked={p?.is_public} />Let other users see my profile</label>
      </Form>
      <section className="mx-auto max-w-md px-5 pb-6">
        <Link href="/chat" className="underline">Go to chat</Link>
        {saved?.map((c) => (
          <details key={c.id} className="mt-2"><summary>Chat saved {new Date(c.created_at).toLocaleDateString("en-GB")}</summary>
            {(c.messages as { mine: boolean; text: string }[]).map((m, i) => <p key={i}>{m.mine ? "You" : "Stranger"}: {m.text}</p>)}
          </details>
        ))}
      </section>
      <form action={logout} className="mx-auto max-w-md px-5 pb-10">
        <Submit className="underline">Log out</Submit>
        {user.is_anonymous && <p className="text-sm text-muted">Logging out of a guest account cannot be undone.</p>}
      </form>
      <DeleteAccount />
    </>
  );
}
