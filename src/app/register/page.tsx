import { Captcha } from "@/components/captcha";
import Link from "next/link";
import { Google } from "@/components/google";
import { register } from "@/app/actions";
import { Age, Credentials, Form, type Search } from "@/components/form";

export default async function Page({ searchParams }: Search) {
  return (
    <Form title="Create account" submit="Create account" action={register} message={(await searchParams).message}>
      <Google />
      <Credentials />
      <Age />
      <Captcha />
      <p>Already registered? <Link className="underline" href="/login">Log in</Link></p>
    </Form>
  );
}
