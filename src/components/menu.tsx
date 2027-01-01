"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, ChevronRight, FileText, Home, LogIn, LogOut, Lock, Menu as Bars, MessageCircle, Shield, ShieldCheck, User, UserPlus, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { createClient } from "@/lib/supabase/client";
import { AppActions } from "./app-tools";
import { ThemeToggle } from "./theme-toggle";

type Item = [string, string, typeof Home];
type Who = { member: boolean; signedIn: boolean; admin: boolean };

export function Menu({ extra }: { extra?: (close: () => void) => React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState<Who>({ member: false, signedIn: false, admin: false });
  const path = usePathname();

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    (async () => {
      const db = createClient();
      const user = (await db.auth.getSession()).data.session?.user;
      const admin = user ? (await db.rpc("is_admin")).data === true : false;
      setWho({ signedIn: !!user, member: !!user && !user.is_anonymous, admin });
    })();
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);

  const groups: [string, Item[]][] = [
    ["Menu", [["/", "Home", Home], ["/chat", "Start chat", MessageCircle]]],
    ["My account", who.member
      ? [["/profile", "My profile", User], ["/friends", "Friends", Users], ["/saved", "Saved chats", BookOpen], ["/notifications", "Notifications", Bell], ["/security", "2-step login", ShieldCheck], ["/settings", "Settings", ShieldCheck], ...(who.admin ? [["/admin", "Admin panel", ShieldCheck] as Item] : [])]
      : [["/login", "Log in", LogIn], ["/register", "Create account", UserPlus]]],
    ["Help and legal", [["/how-it-works", "How it works", BookOpen], ["/sponsor", "Sponsor us", BookOpen], ["/about", "About us", BookOpen], ["/help", "Help", BookOpen], ["/contact", "Contact us", MessageCircle], ["/safety", "Safety", Shield], ["/privacy", "Privacy Policy", Lock], ["/terms", "Terms of Use", FileText]]],
  ];

  async function logout() {
    if (!who.member && !window.confirm("A guest account cannot be recovered after logging out. Continue?")) return;
    await createClient().auth.signOut();
    window.location.reload();
  }

  return (
    <>
      <button type="button" aria-label="Open menu" aria-expanded={open} className="rounded-xl p-2 transition active:scale-90" onClick={() => setOpen(true)}><Bars className="size-6" /></button>
      {open && createPortal(
        <div className="menu-fade fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <aside role="dialog" aria-label="Menu" className="menu-slide ml-auto flex h-full w-80 max-w-[88%] flex-col rounded-l-3xl bg-bg text-fg shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <p className="text-lg font-bold">TwoStranger<span className="text-primary">.my</span></p>
              <button type="button" aria-label="Close menu" className="rounded-full border border-line p-2 transition hover:rotate-90" onClick={() => setOpen(false)}><X className="size-4" /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pb-6">
              {extra?.(() => setOpen(false))}
              {groups.map(([title, items], g) => (
                <nav key={title} className="menu-item mt-4" style={{ animationDelay: `${g * 80 + 80}ms` }}>
                  <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted">{title}</p>
                  {items.map(([href, text, Icon]) => (
                    <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition hover:bg-surface active:scale-95 ${path === href ? "bg-primary/15 font-semibold" : ""}`}>
                      <span className="rounded-xl bg-primary/15 p-2 text-primary"><Icon className="size-4" /></span>
                      <span className="flex-1">{text}</span>
                      <ChevronRight className="size-4 text-muted" />
                    </Link>
                  ))}
                </nav>
              ))}
              <div className="menu-item mt-4 border-t border-line pt-3" style={{ animationDelay: "320ms" }}>
                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted">App</p>
                <AppActions />
                <div className="flex items-center justify-between px-3 py-2"><span>Light / dark theme</span><ThemeToggle /></div>
                {who.signedIn && <button type="button" onClick={logout} className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl border border-line py-3 text-red-500"><LogOut className="size-4" />Log out</button>}
              </div>
            </div>
          </aside>
        </div>,
        document.body,
      )}
    </>
  );
}
