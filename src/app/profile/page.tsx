import Link from "next/link";
import { redirect } from "next/navigation";
import { logout, saveProfile } from "@/app/actions";
import { Form, input, type Search } from "@/components/form";
import { Select } from "@/components/select";
import { countries, interests, languages } from "@/lib/options";
import { Submit } from "@/components/submit";
import { DeleteAccount } from "@/components/delete-account";
import { intents } from "@/lib/safety";
import { Photo } from "@/components/photo";
import { VerifyEmail } from "@/components/verify-email";
import { flag } from "@/lib/options";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ searchParams }: Search) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const [{ data: p }, { data: saved }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("saved_chats").select("id, created_at, messages").eq("user_id", user.id).order("id", { ascending: false }).limit(10),
  ]);
  return (
    <>
      <div className="mx-auto max-w-md px-5 pt-5">
        <div className="rounded-3xl bg-gradient-to-br from-primary/30 to-sky-500/20 p-5 text-center">
          <Photo userId={user.id} url={p?.avatar_url ?? null} canUpload={!user.is_anonymous} />
          <h1 className="mt-2 text-2xl font-bold">{flag(p?.country)} {p?.display_name || p?.username || "Your profile"}</h1>
          {p?.email_verified && <p className="text-sm text-success">✓ Email verified</p>}
        </div>
        {user.email && !p?.email_verified && user.app_metadata.provider === "email" && <div className="mt-3"><VerifyEmail email={user.email} /></div>}
      </div>
      <Form title="Edit details" submit="Save profile" action={saveProfile} message={(await searchParams).message}>
        <label className="block">Your name<input className={input} name="display_name" maxLength={40} defaultValue={p?.display_name ?? ""} /></label>
        <label className="block">Username<input className={input} name="username" defaultValue={p?.username ?? ""} /></label>
        <Select name="country" label="Country" options={countries} value={p?.country} empty="Choose" />
        <Select name="languages" label="Language" options={languages} value={p?.languages?.[0]} empty="Choose" />
        <Select name="interests" label="Interest" options={interests} value={p?.interests?.[0]} empty="Choose" />
        <Select name="looking_for" label="Looking for" options={intents} value={p?.looking_for} empty="Not sure yet" />
        <label className="block">Short bio<input className={input} name="bio" maxLength={160} defaultValue={p?.bio ?? ""} /></label>
        <label className="flex gap-2"><input type="checkbox" name="is_public" defaultChecked={p?.is_public} />Show my name, photo and bio to others</label>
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
      {p?.username && <p className="px-5 pb-4 text-center"><Link className="underline" href={`/profile/${p.username}`}>View my public profile</Link></p>}
      <DeleteAccount />
    </>
  );
}
