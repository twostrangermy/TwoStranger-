"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// Every call is authorised again inside the database (is_admin).
export async function adminAct(kind: "user" | "role" | "setting" | "report", act: string, id?: string, note?: string) {
  const db = await createClient();
  if (kind === "role" && id && (act === "delete_user" || act === "remove_photo")) {
    const { data: files } = await db.storage.from("avatars").list(id);
    if (files?.length) await db.storage.from("avatars").remove(files.map((f) => `${id}/${f.name}`));
  }
  const { error } =
    kind === "user" ? await db.rpc("admin_action", { target: id, act })
    : kind === "report" ? await db.rpc("admin_report_status", { report: Number(id), new_status: act })
    : await db.rpc("admin_control", { act, target: id ?? null, report: null, note: note ?? null });
  revalidatePath("/admin", "layout");
  return error ? error.message : null;
}
