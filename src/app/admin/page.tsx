import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { Submit } from "@/components/submit";
import { Control, Settings } from "./controls";
import { Sponsors } from "./sponsors";
import { flag } from "@/lib/options";
import { createClient } from "@/lib/supabase/server";

type Data = {
  countries: { country: string; users: number }[];
  stats: Record<string, number>;
  users: { id: string; avatar_url: string | null; email: string | null; username: string | null; country: string | null; banned: boolean }[];
  reports: { id: number; reported: string; reason: string; evidence: unknown; created_at: string }[];
  logs: { action: string; target: string; created_at: string }[];
};

async function moderate(form: FormData) {
  "use server";
  const db = await createClient();
  await db.rpc("admin_action", { target: String(form.get("target")), act: String(form.get("act")) });
  revalidatePath("/admin");
}

const Actions = ({ id }: { id: string }) => (
  <form action={moderate} className="flex gap-2">
    <input type="hidden" name="target" value={id} />
    {[["day", "Restrict 24h"], ["ban", "Ban"], ["unban", "Unban"]].map(([v, t]) => (
      <Submit key={v} name="act" value={v} className="rounded-lg border border-line px-2 py-1 text-sm">{t}</Submit>
    ))}
  </form>
);

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q ?? "";
  const db = await createClient();
  const { data, error } = await db.rpc("admin_overview", { search: q });
  if (error) {
    const level = (await db.auth.mfa.getAuthenticatorAssuranceLevel()).data;
    if (level?.currentLevel === "aal1" && level.nextLevel === "aal2") redirect("/security");
    notFound();
  }
  const d = data as Data;
  return (
    <main className="admin mx-auto max-w-3xl space-y-8 px-5 py-8">
      <h1 className="text-3xl font-bold">Admin</h1>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Object.entries(d.stats).map(([k, v]) => <div key={k} className="rounded-lg border border-line p-3"><dt className="text-sm text-muted">{k.replace("_", " ").replace("open ", "all ")}</dt><dd className="text-2xl font-bold">{v}</dd></div>)}
      </dl>
      <section>
        <h2 className="text-xl font-bold">Users by country</h2>
        {d.countries.map((c) => (
          <div key={c.country} className="mt-2 flex items-center gap-2 text-sm"><span className="w-24">{flag(c.country)} {c.country}</span><span className="h-2 rounded-full bg-primary" style={{ width: `${(c.users / d.countries[0].users) * 60}%` }} /><span>{c.users}</span></div>
        ))}
      </section>
      <Settings />
      <Sponsors />
      <section>
        <h2 className="text-xl font-bold">Users</h2>
        <form className="my-3"><input name="q" defaultValue={q} placeholder="Search email, username or ID" className="w-full rounded-lg border border-line bg-surface px-3 py-2" /></form>
        {d.users.map((u) => (
          <div key={u.id} className="space-y-2 border-b border-line py-3">
            {u.avatar_url && <Image unoptimized src={u.avatar_url} alt="" width={48} height={48} referrerPolicy="no-referrer" className="size-12 rounded-full object-cover" />}
            <p className="break-all">{u.email ?? "Guest"} {u.username} {u.country} <small className="text-muted">{u.id}</small>{u.banned && " (restricted)"}</p>
            <Actions id={u.id} />
            <details><summary className="cursor-pointer text-sm">More (roles and permanent delete)</summary>
              <div className="mt-2 flex flex-wrap gap-2"><Control act="remove_photo" label="Remove photo" target={u.id} /><Control act="make_admin" label="Make admin" target={u.id} /><Control act="remove_admin" label="Remove admin" target={u.id} /><Control act="delete_user" label="Delete forever" target={u.id} /></div>
            </details>
          </div>
        ))}
      </section>
      <section>
        <h2 className="text-xl font-bold">Reports</h2>
        {d.reports.map((r) => (
          <details key={r.id} className="border-b border-line py-3">
            <summary>{r.reason}, {new Date(r.created_at).toLocaleDateString("en-GB")}</summary>
            <pre className="my-2 overflow-x-auto text-xs">{JSON.stringify(r.evidence, null, 2)}</pre>
            <p className="mb-2 text-sm text-muted">Messages are supplied by the reporter and are not verified.</p>
            {r.reported && <Actions id={r.reported} />}
            <div className="mt-2"><Control act="dismiss_report" label="Dismiss report" report={r.id} /></div>
          </details>
        ))}
      </section>
      <section>
        <h2 className="text-xl font-bold">Audit log</h2>
        {d.logs.map((l, i) => <p key={i} className="break-all text-sm">{l.action} {l.target} {new Date(l.created_at).toISOString()}</p>)}
      </section>
    </main>
  );
}
