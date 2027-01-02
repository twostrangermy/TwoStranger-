import { LogIn } from "lucide-react";
import Link from "next/link";
import { register } from "@/app/actions";
import { Captcha } from "@/components/captcha";
import { Age, Form, input, type Search } from "@/components/form";
import { Google } from "@/components/google";

export default async function Page({ searchParams }: Search) {
  const fields = [["name", "Your name", "text", "name"], ["email", "Email", "email", "email"], ["password", "Password (8 or more characters)", "password", "new-password"], ["confirm", "Confirm password", "password", "new-password"]];
  return (
    <Form title="Create your account" submit="Create account" action={register} message={(await searchParams).message}>
      <p className="rounded-2xl bg-primary/15 p-3 text-sm">New here? An account lets you add friends, send private messages and save chats.</p>
      <Google />
      {fields.map(([name, label, type, auto]) => (
        <label key={name} className="block">{label}<input className={input} name={name} type={type} autoComplete={auto} required maxLength={name === "name" ? 40 : 72} minLength={type === "password" ? 8 : undefined} /></label>
      ))}
      <Age />
      <Captcha />
      <p><Link className="btn w-full" href="/login"><LogIn className="size-4" />Already have an account? Log in</Link></p>
    </Form>
  );
}
