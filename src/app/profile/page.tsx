import { redirect } from "next/navigation";
import { logout, saveProfile } from "@/app/actions";
import { Form, input, type Search } from "@/components/form";
import { createClient } from "@/lib/supabase/server";

export default async function Page({ searchParams }: Search) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: p } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  const fields = [
    ["username", "Username", p?.username],
    ["country", "Country code (MY, BD)", p?.country],
    ["languages", "Languages, separated by commas", p?.languages?.join(", ")],
    ["interests", "Interests, separated by commas", p?.interests?.join(", ")],
    ["bio", "Short bio", p?.bio],
  ];
  return (
    <>
      <Form title="Your profile" submit="Save profile" action={saveProfile} message={(await searchParams).message}>
        {fields.map(([name, label, value]) => (
          <label key={name} className="block">{label}<input className={input} name={name} defaultValue={value ?? ""} /></label>
        ))}
        <label className="flex gap-2"><input type="checkbox" name="is_public" defaultChecked={p?.is_public} />Let other users see my profile</label>
      </Form>
      <form action={logout} className="mx-auto max-w-md px-5 pb-10">
        <button className="underline">Log out</button>
        {user.is_anonymous && <p className="text-sm text-muted">Logging out of a guest account cannot be undone.</p>}
      </form>
    </>
  );
}
