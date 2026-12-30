import { login } from "@/app/actions";
import { Credentials, Form, type Search } from "@/components/form";

export default async function Page({ searchParams }: Search) {
  return (
    <Form title="Log in" submit="Log in" action={login} message={(await searchParams).message}>
      <Credentials />
    </Form>
  );
}
