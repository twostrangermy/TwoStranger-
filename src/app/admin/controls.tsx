import { revalidatePath } from "next/cache";
import { Submit } from "@/components/submit";
import { createClient } from "@/lib/supabase/server";

async function control(form: FormData) {
  "use server";
  const db = await createClient();
  const value = (k: string) => (form.get(k) === null ? null : String(form.get(k)));
  const act = value("act"), target = value("target");
  if (target && (act === "delete_user" || act === "remove_photo")) {
    const { data: files } = await db.storage.from("avatars").list(target);
    if (files?.length) await db.storage.from("avatars").remove(files.map((x) => `${target}/${x.name}`));
  }
  await db.rpc("admin_control", { act: value("act"), target: value("target"), report: value("report"), note: value("note") });
  revalidatePath("/admin");
}

const small = "rounded-lg border border-line px-2 py-1 text-sm";

export function Control({ act, label, target, report }: { act: string; label: string; target?: string; report?: number }) {
  return (
    <form action={control}>
      {target && <input type="hidden" name="target" value={target} />}
      {report && <input type="hidden" name="report" value={report} />}
      <Submit name="act" value={act} className={small}>{label}</Submit>
    </form>
  );
}

export async function Settings() {
  const { data: s } = await (await createClient()).from("app_settings").select("*").single();
  if (!s) return null;
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Site settings</h2>
      <div className="flex flex-wrap gap-2">
        <Control act="toggle_chat" label={s.chat_open ? "Chat is ON (pause)" : "Chat is PAUSED (open)"} />
        <Control act="toggle_guests" label={s.guests_allowed ? "Guests allowed (stop)" : "Guests stopped (allow)"} />
      </div>
      <form action={control} className="flex gap-2">
        <input name="note" maxLength={200} defaultValue={s.announcement} placeholder="Announcement shown to everyone" className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3" />
        <Submit name="act" value="announce" className={small}>Publish</Submit>
      </form>
    </section>
  );
}
