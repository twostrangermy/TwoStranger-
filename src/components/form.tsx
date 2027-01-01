import { Submit } from "./submit";
export const input = "mt-1 w-full rounded-lg border border-line bg-surface px-3 py-2";

export function Form({ title, message, action, submit, children }: {
  title: string; message?: string; action: (form: FormData) => Promise<void>; submit: string; children: React.ReactNode;
}) {
  return (
    <main className="mx-auto min-h-[60vh] max-w-md px-5 py-14">
      <h1 className="text-3xl font-bold">{title}</h1>
      {message && <p role="status" className="mt-4 rounded-lg border border-line p-3">{message}</p>}
      <form action={action} className="mt-6 space-y-4">
        {children}
        <Submit className="w-full rounded-lg bg-primary-strong px-5 py-3 font-semibold text-white">{submit}</Submit>
      </form>
    </main>
  );
}

export const Age = () => (
  <label className="flex gap-2"><input type="checkbox" name="age" required /><span>I am 18 or older and accept the <a className="underline" href="/terms" target="_blank">Terms</a> and <a className="underline" href="/privacy" target="_blank">Privacy Policy</a>.</span></label>
);

export const Credentials = () => (
  <>
    <label className="block">Email<input className={input} type="email" name="email" required autoComplete="email" /></label>
    <label className="block">Password<input className={input} type="password" name="password" required minLength={8} maxLength={72} /></label>
  </>
);

export type Search = { searchParams: Promise<{ message?: string }> };
