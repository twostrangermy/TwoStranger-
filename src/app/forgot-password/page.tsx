import { Captcha } from "@/components/captcha";
import { forgot } from "@/app/actions";
import { Form, input, type Search } from "@/components/form";

export default async function Page({ searchParams }: Search) {
  return (
    <Form title="Reset password" submit="Send link" action={forgot} message={(await searchParams).message}>
      <label className="block">Email<input className={input} type="email" name="email" required /></label>
      <Captcha />
    </Form>
  );
}
