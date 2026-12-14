"use client";

import { useActionState, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Plus, Trash2 } from "lucide-react";
import type { ComplianceDoc, ComplianceKind } from "@/lib/data";
import ActionButton from "../../_components/ActionButton";
import PhotoInput from "../../_components/PhotoInput";
import { Field, buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { addDoc, deleteDoc, moveDoc, updateDoc, type ComplianceState } from "./actions";

const iconButton = "grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900";

/** Title, text and (for certificates) image fields, used both to add and to edit. */
function DocFields({ kind, doc }: { kind: ComplianceKind; doc?: ComplianceDoc }) {
  const policy = kind === "policy";
  return (
    <>
      {!policy && (
        <div className="max-w-xs">
          <PhotoInput key={doc?.photo?.src ?? "new"} current={doc?.photo} required={!doc} fit="object-contain" />
        </div>
      )}
      <Field label="Title" required>
        <input name="title" defaultValue={doc?.title} required maxLength={150} className={inputClass} />
      </Field>
      <Field label={policy ? "Policy text" : "Short description"} required={policy}>
        <textarea
          name="details"
          defaultValue={doc?.details}
          required={policy}
          maxLength={policy ? 10000 : 300}
          rows={policy ? 7 : 2}
          className={`${inputClass} resize-y`}
        />
      </Field>
    </>
  );
}

function Status({ state, pending }: { state: ComplianceState; pending: boolean }) {
  if (state.error) return <p role="alert" className="text-sm font-medium text-red-600">{state.error}</p>;
  if (state.ok && !pending)
    return (
      <p role="status" className="flex items-center gap-1.5 text-sm font-semibold text-green-700">
        <CheckCircle2 className="size-4" /> Saved
      </p>
    );
  return null;
}

/** Empties itself after a successful save. */
export function AddDocForm({ kind }: { kind: ComplianceKind }) {
  const [round, setRound] = useState(0);
  const [state, action, pending] = useActionState(async (prev: ComplianceState, form: FormData) => {
    const res = await addDoc(kind, prev, form);
    if (res.ok) setRound((r) => r + 1);
    return res;
  }, {});
  const onSubmit = useKeepValuesSubmit(action);

  return (
    <form key={round} onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-dashed border-slate-300 p-4">
      <DocFields kind={kind} />
      <Status state={state} pending={pending} />
      <button type="submit" disabled={pending} className={buttonClass.primary}>
        <Plus className="size-4" /> {pending ? "Saving…" : kind === "policy" ? "Add policy" : "Add certificate"}
      </button>
    </form>
  );
}

export function DocRow({ doc, first, last }: { doc: ComplianceDoc; first: boolean; last: boolean }) {
  const [state, action, pending] = useActionState(updateDoc.bind(null, doc.id), {});
  const onSubmit = useKeepValuesSubmit(action);

  return (
    <li className="rounded-2xl bg-slate-50 p-4">
      <form onSubmit={onSubmit} className="space-y-4">
        <DocFields kind={doc.kind} doc={doc} />
        <Status state={state} pending={pending} />
        <div className="flex items-center gap-1">
          <button type="submit" disabled={pending} className={`${buttonClass.primary} px-4 py-2`}>
            {pending ? "Saving…" : "Save"}
          </button>
          <ActionButton action={moveDoc.bind(null, doc.id, -1)} disabled={first} label="Move up" className={iconButton}>
            <ArrowUp className="size-4" />
          </ActionButton>
          <ActionButton action={moveDoc.bind(null, doc.id, 1)} disabled={last} label="Move down" className={iconButton}>
            <ArrowDown className="size-4" />
          </ActionButton>
          <ActionButton
            action={deleteDoc.bind(null, doc.id)}
            confirm={`Delete “${doc.title}” from the website?`}
            label="Delete"
            className={`${iconButton} hover:text-red-600`}
          >
            <Trash2 className="size-4" />
          </ActionButton>
        </div>
      </form>
    </li>
  );
}
