// Phone photos are large, so shrink them to a JPEG before uploading.
export async function shrink(file: File) {
  const photo = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);
  canvas.getContext("2d")!.drawImage(photo, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail()), "image/jpeg", 0.8));
}
