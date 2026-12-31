import { reset } from "@/app/actions";
import { Form, input, type Search } from "@/components/form";

export default async function Page({ searchParams }: Search) {
  return (
    <Form title="New password" submit="Save password" action={reset} message={(await searchParams).message}>
      <label className="block">New password<input className={input} type="password" name="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
    </Form>
  );
}
