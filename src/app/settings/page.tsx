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
      <Link className={row} href="/profile">Profile and who can see it</Link>
      <Link className={row} href="/forgot-password">Change password</Link>
      <Link className={row} href="/security">2-step login</Link>
      <DeleteAccount />
    </main>
  );
}
