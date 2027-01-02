"use server";
import { TERMS_VERSION } from "@/lib/terms";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const credentials = z.object({ email: z.email(), password: z.string().min(8).max(72) });
const list = (max: number) => z.string().max(200).transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean)).pipe(z.array(z.string()).max(max));
const profile = z.object({
  display_name: z.string().trim().max(40),
  username: z.string().regex(/^([a-z0-9_]{3,20})?$/),
  country: z.string().regex(/^([A-Z]{2})?$/),
  languages: list(5),
  interests: list(10),
  bio: z.string().max(160),
  looking_for: z.enum(["", "friendship", "chat", "relationship"]),
});
const captcha = (form: FormData) => String(form.get("cf-turnstile-response") ?? "") || undefined;
const fail = (path: string, message: string): never => redirect(`${path}?message=${encodeURIComponent(message)}`);

export async function startAsGuest(form: FormData) {
  if (form.get("age") !== "on") fail("/start", "Please confirm that you are 18 or older.");
  const supabase = await createClient();
  let id = (await supabase.auth.getUser()).data.user?.id;
  if (!id) {
    const { data, error } = await supabase.auth.signInAnonymously({ options: { captchaToken: captcha(form) } });
    if (error || !data.user) fail("/start", "Guest access failed. Please try again later.");
    id = data.user!.id;
  }
  const { error } = await supabase.from("user_consents").insert({ user_id: id, terms_version: TERMS_VERSION, age_confirmed: true });
  if (error && error.code !== "23505") fail("/start", "Could not save your confirmation.");
  redirect("/chat");
}

export async function register(form: FormData) {
  const input = credentials.safeParse(Object.fromEntries(form));
  if (!input.success || form.get("age") !== "on") fail("/register", "Enter a valid email, a password of 8 or more characters, and confirm your age.");
  const supabase = await createClient();
  if (form.get("password") !== form.get("confirm")) fail("/register", "The two passwords do not match.");
  const display_name = String(form.get("name") ?? "").trim().slice(0, 40);
  const current = (await supabase.auth.getUser()).data.user;
  if (current?.is_anonymous) {
    const upgraded = await supabase.auth.updateUser(input.data!, { emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback` });
    if (upgraded.error) fail("/register", `Registration failed: ${upgraded.error.message}`);
    await supabase.auth.refreshSession();
    await supabase.from("profiles").update({ display_name }).eq("id", current.id);
    await supabase.from("user_consents").insert({ user_id: current.id, terms_version: TERMS_VERSION, age_confirmed: true });
    if (upgraded.data.user?.email) redirect("/profile");
    fail("/login", "Check your email to confirm your account.");
  }
  const { data, error } = await supabase.auth.signUp({
    ...input.data!,
    options: { captchaToken: captcha(form), emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback` },
  });
  if (error) fail("/register", `Registration failed: ${error.message}`);
  if (data.session) {
    await supabase.from("profiles").update({ display_name }).eq("id", data.user!.id);
    await supabase.from("user_consents").insert({ user_id: data.user!.id, terms_version: TERMS_VERSION, age_confirmed: true });
    redirect("/profile");
  }
  fail("/login", "Check your email to confirm your account.");
}

export async function login(form: FormData) {
  const input = credentials.safeParse(Object.fromEntries(form));
  if (!input.success) fail("/login", "Enter your email and password.");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ ...input.data!, options: { captchaToken: captcha(form) } });
  if (error) fail("/login", error.code === "email_not_confirmed" ? "Confirm your email first." : "Email or password is incorrect.");
  redirect("/profile");
}

export async function logout() {
  await (await createClient()).auth.signOut();
  redirect("/");
}

export async function saveProfile(form: FormData) {
  const input = profile.safeParse(Object.fromEntries(form));
  if (!input.success) fail("/edit-profile", "Check the fields. Username: 3 to 20 lowercase letters, numbers or _.");
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("profiles").update({
    ...input.data!,
    username: input.data!.username || null,
    country: input.data!.country || null,
    looking_for: input.data!.looking_for || null,
    is_public: form.get("is_public") === "on",
    updated_at: new Date().toISOString(),
  }).eq("id", user.id);
  if (error) fail("/edit-profile", error.code === "23505" ? "That username is taken." : "Could not save your profile.");
  fail("/profile", "Profile saved.");
}

export async function forgot(form: FormData) {
  const email = z.email().safeParse(form.get("email"));
  if (email.success) {
    await (await createClient()).auth.resetPasswordForEmail(email.data, { captchaToken: captcha(form), redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=reset` });
  }
  fail("/forgot-password", "If that account exists, a reset link has been sent.");
}

export async function reset(form: FormData) {
  const password = z.string().min(8).max(72).safeParse(form.get("password"));
  if (!password.success) fail("/reset-password", "Use 8 or more characters.");
  const { error } = await (await createClient()).auth.updateUser({ password: password.data! });
  if (error) fail("/reset-password", "Could not change the password. Request a new link.");
  redirect("/profile");
}
