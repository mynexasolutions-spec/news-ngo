"use client";

import { startTransition, type FormEvent } from "react";

/**
 * onSubmit handler that runs a useActionState action without React's automatic form reset,
 * so what the admin typed stays in the fields (after an error, and after saving).
 */
export function useKeepValuesSubmit(formAction: (form: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => formAction(form));
  };
}
