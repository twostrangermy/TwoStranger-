"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function OnlineCount() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const db = createClient();
    const load = () => db.rpc("online_count").then(({ data }) => setCount(Number(data ?? 0)));
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);
  // A very small number would put visitors off, so it stays hidden.
  if (count < 5) return null;
  return <p className="mt-4 flex items-center gap-2 text-sm font-semibold"><span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-success" />{count} people online now</p>;
}
