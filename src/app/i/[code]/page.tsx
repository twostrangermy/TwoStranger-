"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

// Remembers the invite, so it survives the sign-up step before the chat.
export default function Page() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  useEffect(() => {
    localStorage.setItem("invite", code);
    router.replace("/chat");
  }, [code, router]);
  return <main className="min-h-[60vh] px-5 py-10 text-center text-muted">Opening your chat...</main>;
}
