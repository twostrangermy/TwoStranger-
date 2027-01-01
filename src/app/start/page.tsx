import { Captcha } from "@/components/captcha";
import { startAsGuest } from "@/app/actions";
import { Age, Form, type Search } from "@/components/form";

export default async function Page({ searchParams }: Search) {
  return (
    <Form title="Before you chat" submit="Agree and continue" action={startAsGuest} message={(await searchParams).message}>
      <Age />
      <Captcha />
      <p className="text-sm text-muted">If you clear your browser data, you may lose this guest account.</p>
    </Form>
  );
}
