"use client";
import { Bell, ChartColumn, Flag, LayoutDashboard, Megaphone, Menu, MessagesSquare, PanelLeft, Settings, UserCheck, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { flag } from "@/lib/options";
import { adminAct } from "./actions";
import { Sponsors } from "./sponsors";

type User = { id: string; email: string | null; username: string | null; name: string | null; country: string | null; guest: boolean; created: string; last: string | null; avatar: string | null; admin: boolean; ban: string | null };
type Report = { id: number; reporter: string | null; reported: string | null; reason: string; evidence: unknown; status: string; created: string };
export type Data = {
  users: User[]; reports: Report[]; chatTotal: number; chatActive: number;
  chats: { id: string; a: string; b: string; created: string; ended: string | null }[];
  daily: { day: string; n: number }[];
  sponsors: { id: number; title: string; placement: string; active: boolean; clicks: number; created: string }[];
  logs: { action: string; target: string | null; created: string }[];
  settings: { announcement: string; chat_open: boolean; guests_allowed: boolean };
};
export const sections = [["overview", "Overview", LayoutDashboard], ["users", "Users", Users], ["accounts", "Accounts", UserCheck], ["chats", "Live Chats", MessagesSquare], ["reports", "Reports", Flag], ["sponsors", "Sponsors", Megaphone], ["announcements", "Announcements", Bell], ["analytics", "Analytics", ChartColumn], ["settings", "Settings", Settings]] as const;

const card = "rounded-xl border border-line bg-surface p-4 shadow-sm";
const button = "rounded-lg border border-line bg-surface px-3 py-1.5 text-sm hover:bg-bg disabled:opacity-40";
const field = "rounded-lg border border-line bg-surface px-3 py-2 text-sm";
const day = (d: string | null) => (d ? d.slice(0, 10) : "Never");
const short = (id: string | null) => id?.slice(0, 8) ?? "Deleted";
const who = (u?: User) => u?.name || u?.username || u?.email || (u?.guest ? "Guest" : "User");
const Badge = ({ children }: { children: string }) => <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${["banned", "restricted", "pending"].includes(children) ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>{children}</span>;
const Empty = () => <p className="p-6 text-center text-sm text-muted">Nothing here yet.</p>;

function Table({ head, children }: { head: React.ReactNode[]; children: React.ReactNode[] }) {
  return (
    <div className={`${card} overflow-x-auto !p-0`}>
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-b border-line text-xs uppercase text-muted"><tr>{head.map((h, i) => <th key={i} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line [&_td]:px-4 [&_td]:py-2.5">{children}</tbody>
      </table>
      {!children.length && <Empty />}
    </div>
  );
}

function Chart({ title, data }: { title: string; data: [string, number][] }) {
  const max = Math.max(1, ...data.map(([, n]) => n));
  return (
    <figure className={card}>
      <figcaption className="text-sm font-semibold">{title}</figcaption>
      <div className="mt-3 flex h-36 items-end gap-1">
        {data.map(([label, n]) => <div key={label} title={`${label}: ${n}`} aria-label={`${label}: ${n}`} className="flex h-full flex-1 flex-col justify-end text-center text-[10px] text-muted"><span>{n || ""}</span><div className="rounded-t bg-primary" style={{ height: `${(n / max) * 80}%` }} /><span className="truncate">{label}</span></div>)}
      </div>
    </figure>
  );
}

export function Dashboard({ data, section, email, query, today }: { data: Data; section: string; email: string; query: string; today: string }) {
  const [open, setOpen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [q, setQ] = useState(query);
  const [filter, setFilter] = useState({ country: "", type: "", status: "" });
  const [sort, setSort] = useState<{ key: "name" | "country" | "created" | "last"; up: boolean }>({ key: "created", up: false });
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState("pending");
  const [confirm, setConfirm] = useState<{ label: string; run: () => Promise<string | null> } | null>(null);
  const [toast, setToast] = useState("");
  const [busy, start] = useTransition();

  const run = (task: () => Promise<string | null>) => start(async () => {
    const error = await task();
    setConfirm(null); setToast(error ?? "Done.");
    setTimeout(() => setToast(""), 3000);
  });
  const ask = (label: string, task: () => Promise<string | null>) => setConfirm({ label, run: task });

  const byId = new Map(data.users.map((u) => [u.id, u]));
  const user = selected ? byId.get(selected) : undefined;
  const title = sections.find(([k]) => k === section)![1];
  const pending = data.reports.filter((r) => r.status === "pending").length;
  const days = Array.from({ length: 14 }, (_, i) => new Date(Date.parse(today) - (13 - i) * 86400000).toISOString().slice(0, 10));
  const joined = (d: string) => data.users.filter((u) => u.created.startsWith(d)).length;
  const newToday = joined(days[13]), diff = newToday - joined(days[12]);
  const countries = Object.entries(data.users.reduce<Record<string, number>>((m, u) => ({ ...m, [u.country ?? "??"]: (m[u.country ?? "??"] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]);
  const guests = data.users.filter((u) => u.guest).length;

  const rows = data.users.filter((u) =>
    (section !== "accounts" || !u.guest) &&
    `${u.email} ${u.username} ${u.name} ${u.id}`.toLowerCase().includes(q.toLowerCase()) &&
    (!filter.country || u.country === filter.country) &&
    (!filter.type || (filter.type === "guest") === u.guest) &&
    (!filter.status || (u.ban ?? "active") === filter.status),
  ).sort((a, b) => String((sort.key === "name" ? who(a) : a[sort.key]) ?? "").localeCompare(String((sort.key === "name" ? who(b) : b[sort.key]) ?? "")) * (sort.up ? 1 : -1));
  const pages = Math.max(1, Math.ceil(rows.length / 20));
  const current = Math.min(page, pages - 1);
  const th = (key: typeof sort.key, text: string) => <button className="uppercase" onClick={() => setSort({ key, up: sort.key === key ? !sort.up : true })}>{text} {sort.key === key ? (sort.up ? "↑" : "↓") : ""}</button>;
  const pick = (key: keyof typeof filter, label: string, options: string[]) => (
    <select aria-label={label} className={field} value={filter[key]} onChange={(e) => { setFilter({ ...filter, [key]: e.target.value }); setPage(0); }}>
      <option value="">{label}: all</option>{options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
  const link = (id: string | null) => id && byId.has(id) ? <button className="text-primary underline" onClick={() => setSelected(id)}>{who(byId.get(id))}</button> : short(id);

  const userActions = (id: string) => (
    <div className="flex flex-wrap gap-2">
      <button className={button} onClick={() => ask("Restrict this user for 24 hours?", () => adminAct("user", "day", id))}>Restrict 24h</button>
      <button className={button} onClick={() => ask("Ban this user?", () => adminAct("user", "ban", id))}>Ban</button>
      <button className={button} onClick={() => run(() => adminAct("user", "unban", id))}>Unban</button>
    </div>
  );
  const stat = (label: string, value: number, note?: string) => <div key={label} className={card}><p className="text-sm text-muted">{label}</p><p className="mt-1 text-3xl font-semibold">{value}</p>{note && <p className="text-xs text-muted">{note}</p>}</div>;
  const list = (heading: string, items: [string, string][]) => <div className={card}><h2 className="mb-2 text-sm font-semibold">{heading}</h2>{items.length ? items.map(([a, b], i) => <p key={i} className="flex justify-between gap-3 border-t border-line py-1.5 text-sm"><span className="truncate">{a}</span><span className="text-muted">{b}</span></p>) : <Empty />}</div>;
  const toggle = (label: string, on: boolean, act: string) => (
    <div className="flex items-center justify-between gap-4 py-2"><span>{label}</span>
      <button role="switch" aria-checked={on} aria-label={label} disabled={busy} onClick={() => ask(`Turn ${label} ${on ? "off" : "on"}?`, () => adminAct("setting", act))} className={`h-6 w-11 rounded-full p-0.5 transition ${on ? "bg-primary" : "bg-line"}`}><span className={`block size-5 rounded-full bg-white shadow transition ${on ? "translate-x-5" : ""}`} /></button>
    </div>
  );
  const growth = <Chart title="New registrations, 14 days" data={days.map((d) => [d.slice(8), data.users.filter((u) => !u.guest && u.created.startsWith(d)).length])} />;
  const weekly = <Chart title="New users per week" data={[3, 2, 1, 0].map((w) => [w ? `-${w}w` : "This", data.users.filter((u) => { const age = Math.floor((Date.parse(today) - Date.parse(u.created)) / 604800000); return age === w; }).length])} />;
  const byCountry = <Chart title="Users by country" data={countries.slice(0, 8).map(([c, n]) => [`${flag(c)}${c}`, n])} />;
  const split = <Chart title="Guests vs registered" data={[["Guests", guests], ["Registered", data.users.length - guests]]} />;

  return (
    <div className="admin-light fixed inset-0 z-40 flex bg-bg text-fg">
      {open && <button aria-label="Close menu" className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-line bg-surface p-3 transition md:static md:translate-x-0 ${narrow ? "md:w-16" : ""} ${open ? "" : "-translate-x-full"}`}>
        <Link href="/" className="mb-4 flex items-center gap-2 px-2 font-semibold"><Image src="/logo.png" alt="TwoStranger" width={28} height={28} /><span className={narrow ? "md:hidden" : ""}>TwoStranger</span></Link>
        <nav className="flex-1 space-y-0.5 overflow-y-auto">
          {sections.map(([key, text, Icon]) => <Link key={key} href={key === "overview" ? "/admin" : `/admin/${key}`} title={text} onClick={() => setOpen(false)} aria-current={key === section ? "page" : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${key === section ? "bg-primary/10 font-medium text-primary" : "text-muted hover:bg-bg"}`}><Icon className="size-4 shrink-0" /><span className={narrow ? "md:hidden" : ""}>{text}</span></Link>)}
        </nav>
        <p className={`truncate border-t border-line px-2 pt-3 text-xs text-muted ${narrow ? "md:hidden" : ""}`}>{email}</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-2">
          <button aria-label="Menu" className="md:hidden" onClick={() => setOpen(true)}><Menu className="size-5" /></button>
          <button aria-label="Collapse sidebar" className="hidden md:block" onClick={() => setNarrow(!narrow)}><PanelLeft className="size-5" /></button>
          <div className="mr-auto"><p className="text-xs text-muted">Admin / {title} · {day(today)}</p><h1 className="font-semibold">{title}</h1></div>
          <form action="/admin/users" className="hidden sm:block"><input name="q" placeholder="Search users..." aria-label="Search users" className={field} /></form>
          <Link href="/admin/reports" aria-label={`${pending} pending reports`} className="relative p-1"><Bell className="size-5" />{pending > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1 text-[10px] text-white">{pending}</span>}</Link>
          <details className="relative"><summary className="flex size-8 cursor-pointer list-none items-center justify-center rounded-full bg-primary text-sm text-white">{email[0].toUpperCase()}</summary>
            <div className={`${card} absolute right-0 z-10 mt-2 w-44 text-sm`}><Link className="block py-1" href="/profile">My profile</Link><Link className="block py-1" href="/security">2-step login</Link><Link className="block py-1" href="/">Back to site</Link></div>
          </details>
        </header>

        <main className="flex-1 space-y-4 overflow-y-auto p-4">
          {section === "overview" && <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
              {stat("Total guests", guests)}{stat("Registered", data.users.length - guests)}{stat("New today (UTC)", newToday, `${diff >= 0 ? "+" : ""}${diff} vs yesterday`)}{stat("Active chats", data.chatActive)}{stat("Reports", data.reports.length, `${pending} pending`)}{stat("Active sponsors", data.sponsors.filter((s) => s.active).length)}
            </div>
            <div className="grid gap-3 lg:grid-cols-2">{growth}{weekly}{byCountry}{split}
              {list("Recent users", data.users.slice(0, 5).map((u) => [who(u), day(u.created)]))}
              {list("Recent reports", data.reports.slice(0, 5).map((r) => [r.reason, day(r.created)]))}
              {list("Recent moderation", data.logs.slice(0, 5).map((l) => [`${l.action} ${short(l.target)}`, day(l.created)]))}
              {list("Latest sponsors", data.sponsors.slice(0, 5).map((s) => [s.title, `${s.clicks} clicks`]))}
            </div>
          </>}

          {(section === "users" || section === "accounts") && <>
            <div className="flex flex-wrap gap-2">
              <input className={`${field} min-w-52 flex-1`} placeholder="Email, username or ID" aria-label="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} />
              {pick("country", "Country", countries.map(([c]) => c).filter((c) => c !== "??"))}{section === "users" && pick("type", "Type", ["guest", "registered"])}{pick("status", "Status", ["active", "restricted", "banned"])}
            </div>
            <Table head={[th("name", "User"), "Username / Email", "User ID", th("country", "Country"), "Type", "Status", th("created", "Registered"), th("last", "Last sign-in"), "Actions"]}>
              {rows.slice(current * 20, current * 20 + 20).map((u) => (
                <tr key={u.id} className="hover:bg-bg">
                  <td>{who(u)}{u.admin && " · admin"}</td><td>{u.username ?? u.email ?? "-"}</td><td className="font-mono text-xs">{short(u.id)}</td><td>{flag(u.country)} {u.country ?? "-"}</td><td>{u.guest ? "Guest" : "Registered"}</td><td><Badge>{u.ban ?? "active"}</Badge></td><td>{day(u.created)}</td><td>{day(u.last)}</td>
                  <td><button className={button} onClick={() => setSelected(u.id)}>View</button></td>
                </tr>
              ))}
            </Table>
            <div className="flex items-center justify-between text-sm"><span>{rows.length} users</span><span className="flex items-center gap-2"><button className={button} disabled={!current} onClick={() => setPage(current - 1)}>Previous</button>{current + 1} / {pages}<button className={button} disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</button></span></div>
          </>}

          {section === "chats" && <>
            <div className="grid grid-cols-2 gap-3">{stat("Active now", data.chatActive)}{stat("All conversations", data.chatTotal)}</div>
            <p className="text-sm text-muted">Latest 200 sessions. Message content is not shown to admins.</p>
            <Table head={["Session", "First user", "Second user", "Started (UTC)", "Status"]}>
              {data.chats.map((c) => <tr key={c.id}><td className="font-mono text-xs">{short(c.id)}</td><td>{link(c.a)}</td><td>{link(c.b)}</td><td>{c.created.slice(0, 16).replace("T", " ")}</td><td><Badge>{c.ended ? "ended" : "active"}</Badge></td></tr>)}
            </Table>
          </>}

          {section === "reports" && <>
            <div className="flex flex-wrap gap-2">{["pending", "reviewed", "resolved", "dismissed"].map((t) => <button key={t} aria-pressed={tab === t} className={`${button} capitalize ${tab === t ? "!border-primary text-primary" : ""}`} onClick={() => setTab(t)}>{t} ({data.reports.filter((r) => r.status === t).length})</button>)}</div>
            <Table head={["ID", "Reported", "Reporter", "Reason", "Date", "Status", "Actions"]}>
              {data.reports.filter((r) => r.status === tab).map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td><td>{link(r.reported)}</td><td>{link(r.reporter)}</td>
                  <td><details><summary className="cursor-pointer capitalize">{r.reason}</summary><pre className="max-w-xs overflow-x-auto text-xs">{JSON.stringify(r.evidence, null, 2)}</pre><p className="text-xs text-muted">Supplied by the reporter, not verified.</p></details></td>
                  <td>{day(r.created)}</td><td><Badge>{r.status}</Badge></td>
                  <td><select aria-label="Set status" className={field} value={r.status} disabled={busy} onChange={(e) => { const next = e.target.value; ask(`Mark report ${r.id} as ${next}?`, () => adminAct("report", next, String(r.id))); }}>{["pending", "reviewed", "resolved", "dismissed"].map((s) => <option key={s}>{s}</option>)}</select></td>
                </tr>
              ))}
            </Table>
            {list("Moderation history", data.logs.slice(0, 20).map((l) => [`${l.action} ${short(l.target)}`, day(l.created)]))}
          </>}

          {section === "sponsors" && <div className={card}><Sponsors /></div>}

          {section === "announcements" && (
            <form className={`${card} max-w-xl space-y-3`} onSubmit={(e) => { e.preventDefault(); const note = String(new FormData(e.currentTarget).get("note")); run(() => adminAct("setting", "announce", undefined, note)); }}>
              <h2 className="font-semibold">Site announcement</h2>
              <textarea name="note" maxLength={200} rows={3} defaultValue={data.settings.announcement} aria-label="Announcement" placeholder="Leave empty to remove it" className={`${field} w-full`} />
              <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-sm text-white disabled:opacity-50">{busy ? "Saving..." : "Publish"}</button>
            </form>
          )}

          {section === "analytics" && <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{stat("Guests", guests)}{stat("Registered", data.users.length - guests)}{stat("Sponsor clicks", data.sponsors.reduce((n, s) => n + s.clicks, 0))}{stat("Reports", data.reports.length)}</div>
            <p className="text-sm text-muted">Total website visitors are not stored in this database; see Google Analytics.</p>
            <div className="grid gap-3 lg:grid-cols-2">
              <Chart title="People who chatted each day (UTC)" data={data.daily.map((d) => [d.day.slice(8), d.n])} />{growth}{weekly}{byCountry}
              <Chart title="Reports by reason" data={["harassment", "spam", "threats", "inappropriate", "impersonation", "other"].map((r) => [r.slice(0, 6), data.reports.filter((x) => x.reason === r).length])} />
              <Chart title="Sponsor clicks" data={data.sponsors.slice(0, 8).map((s) => [`${s.id}. ${s.title}`, s.clicks])} />
            </div>
          </>}

          {section === "settings" && (
            <div className={`${card} max-w-xl`}>
              <h2 className="font-semibold">General</h2>
              {toggle("Chat", data.settings.chat_open, "toggle_chat")}
              {toggle("Guest access", data.settings.guests_allowed, "toggle_guests")}
              <Link className="block py-2 text-primary underline" href="/admin/announcements">Edit the site announcement</Link>
            </div>
          )}
        </main>
      </div>

      {user && (
        <div role="dialog" aria-label="User details" className="fixed inset-y-0 right-0 z-50 w-full max-w-md space-y-3 overflow-y-auto border-l border-line bg-surface p-5 shadow-2xl">
          <button className={button} onClick={() => setSelected(null)}>Close</button>
          {user.avatar && <Image unoptimized src={user.avatar} alt="" width={64} height={64} referrerPolicy="no-referrer" className="size-16 rounded-full object-cover" />}
          <h2 className="text-lg font-semibold">{who(user)} <Badge>{user.ban ?? "active"}</Badge></h2>
          <p className="break-all text-sm text-muted">{user.email ?? "Guest"}<br />{user.id}<br />Joined {day(user.created)} · last sign-in {day(user.last)}</p>
          <p className="text-sm">{data.chats.filter((c) => c.a === user.id || c.b === user.id).length} recent chats · {data.reports.filter((r) => r.reported === user.id).length} reports against</p>
          {userActions(user.id)}
          <div className="flex flex-wrap gap-2 border-t border-line pt-3">
            <button className={button} disabled={user.guest} onClick={() => ask(user.admin ? "Remove admin role?" : "Give this user full admin access?", () => adminAct("role", user.admin ? "remove_admin" : "make_admin", user.id))}>{user.admin ? "Remove admin" : "Make admin"}</button>
            <button className={button} onClick={() => ask("Remove this profile photo?", () => adminAct("role", "remove_photo", user.id))}>Remove photo</button>
            <button className={`${button} text-red-600`} onClick={() => ask("Permanently delete this user? This cannot be undone.", () => adminAct("role", "delete_user", user.id))}>Delete forever</button>
          </div>
          {list("Moderation history", data.logs.filter((l) => l.target === user.id).map((l) => [l.action, day(l.created)]))}
          {list("Reports against", data.reports.filter((r) => r.reported === user.id).map((r) => [r.reason, r.status]))}
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onKeyDown={(e) => { if (e.key === "Escape") setConfirm(null); }}>
          <div role="alertdialog" aria-label="Confirm" className={`${card} w-full max-w-sm space-y-4`}>
            <p>{confirm.label}</p>
            <div className="flex justify-end gap-2"><button autoFocus className={button} onClick={() => setConfirm(null)}>Cancel</button><button disabled={busy} className="rounded-lg bg-primary px-4 py-1.5 text-sm text-white" onClick={() => run(confirm.run)}>{busy ? "Working..." : "Confirm"}</button></div>
          </div>
        </div>
      )}
      {toast && <p role="status" className={`${card} fixed bottom-4 right-4 z-[70] text-sm`}>{toast}</p>}
    </div>
  );
}
