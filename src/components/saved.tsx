"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function DeleteSaved({ id }: { id: number }) {
  const router = useRouter();
  const [state, setState] = useState<"" | "sure" | "busy">("");
  async function remove() {
    setState("busy");
    const { error } = await createClient().from("saved_chats").delete().eq("id", id);
    if (error) return setState("");
    router.push("/saved");
    router.refresh();
  }
  return <button disabled={state === "busy"} className="chip text-red-500" onClick={() => (state ? remove() : setState("sure"))}>{state === "sure" ? "Tap again to delete" : state === "busy" ? "Deleting..." : "Delete"}</button>;
}
