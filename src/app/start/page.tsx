import { Captcha } from "@/components/captcha";
import { startAsGuest } from "@/app/actions";
import { Age, Form, type Search } from "@/components/form";

export default async function Page({ searchParams }: Search) {
  return (
    <Form title="Continue as guest" submit="Continue as guest" action={startAsGuest} message={(await searchParams).message}>
      <Age />
      <Captcha />
      <p className="text-sm text-muted">If you clear your browser data, you may lose this guest account.</p>
    </Form>
  );
}
