import { register } from "@/app/actions";
import { Age, Credentials, Form, type Search } from "@/components/form";

export default async function Page({ searchParams }: Search) {
  return (
    <Form title="Create account" submit="Create account" action={register} message={(await searchParams).message}>
      <Credentials />
      <Age />
    </Form>
  );
}
