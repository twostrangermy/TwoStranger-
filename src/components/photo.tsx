"use client";
import { Camera, UserRound } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function Photo({ userId, url, canUpload }: { userId: string; url: string | null; canUpload: boolean }) {
  const [photo, setPhoto] = useState(url);
  const [note, setNote] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setNote("Uploading...");
    try {
      // Redrawing crops to a square, shrinks the file and drops location metadata.
      const img = await createImageBitmap(file);
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      canvas.getContext("2d")!.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320);
      const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no()), "image/jpeg", 0.85));
      const db = createClient();
      const { data: old } = await db.storage.from("avatars").list(userId);
      const path = `${userId}/${Date.now()}.jpg`;
      const { error } = await db.storage.from("avatars").upload(path, blob, { contentType: "image/jpeg" });
      if (error) throw error;
      const next = db.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      const saved = await db.from("profiles").update({ avatar_url: next }).eq("id", userId);
      if (saved.error) throw saved.error;
      if (old?.length) await db.storage.from("avatars").remove(old.map((f) => `${userId}/${f.name}`));
      setPhoto(next);
      setNote("Photo updated.");
    } catch {
      setNote("Could not upload that image.");
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <label className="relative cursor-pointer">
        {photo ? <Image unoptimized src={photo} alt="Your photo" width={112} height={112} referrerPolicy="no-referrer" className="size-28 rounded-full border-4 border-bg object-cover" />
          : <span className="flex size-28 items-center justify-center rounded-full border-4 border-bg bg-surface"><UserRound className="size-12 text-muted" /></span>}
        {canUpload && <><span className="absolute bottom-0 right-0 rounded-full bg-primary-strong p-2 text-white"><Camera className="size-4" /></span>
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => upload(e.target.files?.[0])} /></>}
      </label>
      <p role="status" className="text-xs text-muted">{note || (canUpload ? "Tap to change your photo" : "Create an account to add a photo")}</p>
    </div>
  );
}
