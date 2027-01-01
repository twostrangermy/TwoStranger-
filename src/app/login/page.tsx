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
      <p><Link className="underline" href="/forgot-password">Forgot password?</Link></p>
      <p>No account? <Link className="underline" href="/register">Create an account</Link></p>
    </Form>
  );
}
