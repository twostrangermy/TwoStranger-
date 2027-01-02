"use client";
import { Trash2, X } from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function DeleteAccount() {
  const [state, setState] = useState<"" | "confirm" | "busy" | "failed">("");
  async function remove() {
    setState("busy");
    const db = createClient();
    const id = (await db.auth.getUser()).data.user?.id;
    if (id) {
      const { data: files } = await db.storage.from("avatars").list(id);
      if (files?.length && (await db.storage.from("avatars").remove(files.map((x) => `${id}/${x.name}`))).error) return setState("failed");
    }
    const { error } = await db.rpc("delete_my_account");
    if (error) return setState("failed");
    await db.auth.signOut({ scope: "local" });
    window.location.assign("/");
  }
  return (
    <div className="mx-auto max-w-md px-5 pb-10">
      {state === "" ? <button className="btn w-full !border-red-500/40 !py-3 text-red-500" onClick={() => setState("confirm")}><Trash2 className="size-4" />Delete my account</button> : (
        <div className="rounded-lg border border-line p-3">
          <p>This permanently deletes your profile, messages and saved chats. Reports may be kept.</p>
          <button disabled={state === "busy"} className="mt-2 rounded-lg bg-red-600 px-3 py-2 text-white disabled:opacity-60" onClick={remove}>{state === "busy" ? "Deleting..." : "Yes, delete"}</button>
          <button className="btn ml-3" onClick={() => setState("")}><X className="size-4" />Cancel</button>
          {state === "failed" && <p role="status">Could not delete. Contact support.</p>}
        </div>
      )}
    </div>
  );
}
