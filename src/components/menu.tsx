"use client";
import Link from "next/link";
import { Menu as Bars } from "lucide-react";
import { useState } from "react";
import { AppActions } from "./app-tools";
import { ThemeToggle } from "./theme-toggle";

const links = [["/", "Home"], ["/chat", "Chat"], ["/profile", "My profile"], ["/friends", "Friends"], ["/notifications", "Notifications"], ["/login", "Log in"], ["/register", "Create account"], ["/how-it-works", "How to use and matching"], ["/safety", "Safety"], ["/privacy", "Privacy Policy"], ["/terms", "Terms"]];

export function Menu() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label="Menu" aria-expanded={open} className="rounded-md p-2" onClick={() => setOpen(!open)}><Bars className="size-6" /></button>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setOpen(false)}>
          <nav className="ml-auto flex h-full w-72 max-w-[85%] flex-col gap-1 overflow-y-auto bg-bg p-4 text-fg">
            {links.map(([href, text]) => <Link key={href} href={href} className="rounded-lg px-3 py-3 hover:bg-surface">{text}</Link>)}
            <AppActions />
            <div className="px-3 py-2" onClick={(e) => e.stopPropagation()}><ThemeToggle /></div>
          </nav>
        </div>
      )}
    </>
  );
}
