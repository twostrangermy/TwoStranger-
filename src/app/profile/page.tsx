import Link from "next/link";
import { redirect } from "next/navigation";
import { logout, saveProfile } from "@/app/actions";
import { Form, input, type Search } from "@/components/form";
import { Select } from "@/components/select";
import { countries, interests, languages } from "@/lib/options";
import { Submit } from "@/components/submit";
import { DeleteAccount } from "@/components/delete-account";
import { intents } from "@/lib/safety";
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
        <Select name="looking_for" label="Looking for" options={intents} value={p?.looking_for} empty="Not sure yet" />
        <label className="block">Short bio<input className={input} name="bio" maxLength={160} defaultValue={p?.bio ?? ""} /></label>
        <label className="flex gap-2"><input type="checkbox" name="is_public" defaultChecked={p?.is_public} />Let other users see my profile</label>
      </Form>
      <section className="mx-auto max-w-md space-y-3 px-5 pb-6">
        <Link href="/chat" className="block rounded-2xl bg-primary/15 py-3 text-center font-semibold">💬 Go to chat</Link>
        {!!saved?.length && <h2 className="pt-2 font-semibold">Saved chats</h2>}
        {saved?.map((c) => (
          <details key={c.id} className="rounded-2xl border border-line bg-surface p-4">
            <summary className="cursor-pointer">Chat on {new Date(c.created_at).toLocaleDateString("en-GB")}</summary>
            <div className="mt-3 space-y-2">
              {(c.messages as { mine: boolean; text: string }[]).map((m, i) => <p key={i} className={`w-fit max-w-[85%] break-words rounded-2xl px-3 py-2 text-sm ${m.mine ? "ml-auto bg-primary-strong text-white" : "border border-line bg-bg"}`}>{m.text}</p>)}
            </div>
          </details>
        ))}
        <form action={logout}>
          <Submit className="w-full rounded-2xl border border-line bg-surface py-3 font-semibold">Log out</Submit>
          {user.is_anonymous && <p className="mt-1 text-sm text-muted">Logging out of a guest account cannot be undone.</p>}
        </form>
      </section>
      <DeleteAccount />
    </>
  );
}
