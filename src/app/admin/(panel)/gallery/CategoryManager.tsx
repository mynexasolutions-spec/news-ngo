"use client";

import { useActionState } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import ActionButton from "../../_components/ActionButton";
import { buttonClass, inputClass } from "../../_components/form";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import { addCategory, deleteCategory, renameCategory } from "./actions";

export type CategoryRowData = { name: string; photos: number; programs: number };

function Row({ row }: { row: CategoryRowData }) {
  const [state, action, pending] = useActionState(renameCategory.bind(null, row.name), {});
  const onSubmit = useKeepValuesSubmit(action);
  const used = [
    row.photos ? `${row.photos} photo${row.photos > 1 ? "s" : ""}` : "",
    row.programs ? `${row.programs} programme${row.programs > 1 ? "s" : ""}` : "",
  ].filter(Boolean);

  return (
    <li className="rounded-2xl bg-slate-50 p-3">
      <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
        <input
          name="name"
          defaultValue={row.name}
          maxLength={30}
          required
          aria-label={`Name of category ${row.name}`}
          className={`${inputClass} max-w-xs`}
        />
        <button type="submit" disabled={pending} className={`${buttonClass.secondary} px-4 py-2`}>
          {pending ? "Saving…" : "Rename"}
        </button>
        <span className="text-sm text-slate-500">{used.length ? `Used by ${used.join(" and ")}` : "Not used yet"}</span>
        <span className="ml-auto" />
        <ActionButton
          action={deleteCategory.bind(null, row.name)}
          confirm={`Delete the category “${row.name}”?`}
          label={`Delete category ${row.name}`}
          className="grid size-9 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-red-600"
        >
          <Trash2 className="size-4" />
        </ActionButton>
      </form>
      {state.error && <p className="mt-2 text-sm font-medium text-red-600">{state.error}</p>}
      {state.ok && !pending && (
        <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-green-700">
          <CheckCircle2 className="size-4" /> Saved
        </p>
      )}
    </li>
  );
}

function AddForm() {
  // A plain form action: React clears the field after a successful add.
  const [state, action, pending] = useActionState(addCategory, {});
  return (
    <form action={action} className="mt-4 flex flex-wrap items-start gap-2">
      <div className="min-w-0 flex-1 sm:max-w-xs">
        <input name="name" required maxLength={30} placeholder="New category, e.g. Nutrition" aria-label="New category name" className={inputClass} />
        {state.error && <p className="mt-1.5 text-sm font-medium text-red-600">{state.error}</p>}
      </div>
      <button type="submit" disabled={pending} className={buttonClass.primary}>
        <Plus className="size-4" /> {pending ? "Adding…" : "Add category"}
      </button>
    </form>
  );
}

/** Add, rename and delete gallery categories. */
export default function CategoryManager({ rows }: { rows: CategoryRowData[] }) {
  return (
    <details className="group rounded-3xl bg-white ring-1 ring-slate-200">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 sm:px-6">
        <span>
          <span className="font-display text-lg font-bold text-navy-900">Categories</span>
          <span className="ml-2 text-sm text-slate-500">{rows.length} · add, rename or delete</span>
        </span>
        <span className="text-sm font-semibold text-brand-blue group-open:hidden">Manage</span>
        <span className="hidden text-sm font-semibold text-slate-500 group-open:inline">Close</span>
      </summary>
      <div className="border-t border-slate-100 px-5 pt-4 pb-5 sm:px-6">
        <p className="text-sm text-slate-500">
          Categories filter the Gallery page and can be linked to a programme. A category in use can&apos;t be deleted
          until its photos are moved.
        </p>
        <ul className="mt-4 space-y-2">
          {rows.map((r) => (
            <Row key={r.name} row={r} />
          ))}
        </ul>
        <AddForm />
      </div>
    </details>
  );
}
