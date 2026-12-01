"use client";

import { use, useActionState } from "react";
import { LogIn } from "lucide-react";
import { login, type LoginState } from "./actions";
import { Field, inputClass } from "../_components/form";

export default function LoginForm({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const next = use(searchParams).next;
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={typeof next === "string" ? next : ""} />
      <Field label="Email">
        <input
          name="email"
          type="email"
          required
          autoComplete="username"
          defaultValue={state.email}
          className={inputClass}
        />
      </Field>
      <Field label="Password">
        <input name="password" type="password" required autoComplete="current-password" className={inputClass} />
      </Field>
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3 font-bold text-white transition hover:bg-brand-orange-dark disabled:opacity-60"
      >
        <LogIn className="size-5" /> {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
