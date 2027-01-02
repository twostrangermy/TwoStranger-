import { ChevronRight, KeyRound, ShieldCheck, User } from "lucide-react";
import Link from "next/link";
import { AppActions } from "@/components/app-tools";
import { AutoNext } from "@/components/auto-next";
import { DeleteAccount } from "@/components/delete-account";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata = { title: "Settings", robots: { index: false } };
const row = "block rounded-2xl border border-line p-3";

export default function Page() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-md space-y-3 px-5 py-10">
      <h1 className="text-3xl font-bold">Settings</h1>
      <AutoNext />
      <div className={`${row} flex items-center justify-between`}><span>Light or dark theme</span><ThemeToggle /></div>
      <div className={row}><AppActions /></div>
      <Link className={`${row} flex items-center gap-3`} href="/profile"><User className="size-5 text-primary" /><span className="flex-1">Profile and who can see it</span><ChevronRight className="size-4 text-muted" /></Link>
      <Link className={`${row} flex items-center gap-3`} href="/forgot-password"><KeyRound className="size-5 text-primary" /><span className="flex-1">Change password</span><ChevronRight className="size-4 text-muted" /></Link>
      <Link className={`${row} flex items-center gap-3`} href="/security"><ShieldCheck className="size-5 text-primary" /><span className="flex-1">2-step login</span><ChevronRight className="size-4 text-muted" /></Link>
      <DeleteAccount />
    </main>
  );
}
