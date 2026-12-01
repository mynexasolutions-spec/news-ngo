"use client";

import { useActionState, useState } from "react";
import { Upload } from "lucide-react";
import { buttonClass } from "./form";
import PhotoInput from "./PhotoInput";

type Result = { error?: string };

/** A single-photo upload form that resets itself after a successful upload. */
export default function AddPhotoForm({
  action,
  label = "Add photo",
  keepPng = false,
  fit,
  aspect,
  children,
}: {
  action: (prev: Result, form: FormData) => Promise<Result>;
  label?: string;
  keepPng?: boolean;
  fit?: "object-cover" | "object-contain";
  aspect?: string;
  children?: React.ReactNode;
}) {
  const [round, setRound] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [state, formAction, pending] = useActionState(async (prev: Result, form: FormData) => {
    const res = await action(prev, form);
    if (!res?.error) {
      setRound((r) => r + 1); // fresh, empty photo picker
      setChosen(false);
    }
    return res ?? {};
  }, {});

  return (
    <form action={formAction} className="space-y-3">
      <PhotoInput key={round} required keepPng={keepPng} fit={fit} aspect={aspect} onChosen={setChosen} />
      {children}
      {state.error && <p className="text-sm font-medium text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending || !chosen} className={`${buttonClass.primary} w-full`}>
        <Upload className="size-4" /> {pending ? "Uploading…" : label}
      </button>
    </form>
  );
}
