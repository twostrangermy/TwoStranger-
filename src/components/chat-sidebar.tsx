import { Bell, Home, Shield, User, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const links = [["/", "Home", Home], ["/profile", "My profile", User], ["/friends", "Friends", Users], ["/notifications", "Notifications", Bell], ["/safety", "Safety", Shield]] as const;

export function ChatSidebar({ children }: { children?: React.ReactNode }) {
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col gap-4 overflow-y-auto border-r border-line bg-surface p-4 md:flex">
      <Link href="/" className="flex items-center gap-2 text-lg font-bold"><Image src="/logo.png" alt="" width={36} height={36} />TwoStranger.my</Link>
      <nav className="flex flex-col">
        {links.map(([href, text, Icon]) => <Link key={href} href={href} target={href === "/" ? undefined : "_blank"} className="flex items-center gap-3 rounded-xl px-3 py-2 hover:bg-bg"><Icon className="size-4 text-primary" />{text}</Link>)}
      </nav>
      {children}
      <div className="mt-auto space-y-1 text-xs text-muted">
        <p><kbd className="rounded border border-line px-1">Enter</kbd> send, <kbd className="rounded border border-line px-1">Esc</kbd> next stranger</p>
        <p>Never share passwords, money or your address.</p>
      </div>
    </aside>
  );
}
