import { KeyRound, UserPlus } from "lucide-react";
import { Captcha } from "@/components/captcha";
import Link from "next/link";
import { Google } from "@/components/google";
import { login } from "@/app/actions";
import { Credentials, Form, type Search } from "@/components/form";

export default async function Page({ searchParams }: Search) {
  return (
    <Form title="Welcome back" submit="Log in" action={login} message={(await searchParams).message}>
      <Google />
      <Credentials />
      <Captcha />
      <p><Link className="btn w-full" href="/forgot-password"><KeyRound className="size-4" />Forgot password?</Link></p>
      <p><Link className="btn w-full" href="/register"><UserPlus className="size-4" />Create an account</Link></p>
    </Form>
  );
}
