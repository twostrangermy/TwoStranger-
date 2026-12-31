"use client";
import { LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

export function Submit({ children, className, name, value }: { children: React.ReactNode; className?: string; name?: string; value?: string }) {
  const { pending, data } = useFormStatus();
  const mine = pending && (!name || data?.get(name) === value);
  return (
    <button name={name} value={value} disabled={pending} aria-busy={mine} className={`${className} inline-flex items-center justify-center gap-2 disabled:opacity-60`}>
      {mine && <LoaderCircle className="size-4 animate-spin" />}
      {children}
    </button>
  );
}
