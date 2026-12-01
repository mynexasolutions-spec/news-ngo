"use client";

import { useActionState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { Field, buttonClass, inputClass } from "../../_components/form";
import { changePassword, type PasswordState } from "./actions";

export default function PasswordForm() {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, {});

  return (
    <form action={action} className="space-y-4">
      <Field label="Current password" required>
        <input name="current" type="password" required autoComplete="current-password" className={inputClass} />
      </Field>
      <Field label="New password" required hint="At least 8 characters.">
        <input name="next" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={inputClass} />
      </Field>
      <Field label="Confirm new password" required>
        <input name="confirm" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={inputClass} />
      </Field>

      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">
          <CheckCircle2 className="size-4" /> Password changed. Other devices have been logged out.
        </p>
      )}

      <button type="submit" disabled={pending} className={buttonClass.primary}>
        <KeyRound className="size-4" /> {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
