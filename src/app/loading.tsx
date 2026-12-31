import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return <div role="status" className="flex min-h-[60vh] items-center justify-center gap-2 text-muted"><LoaderCircle className="size-5 animate-spin" />Loading...</div>;
}
