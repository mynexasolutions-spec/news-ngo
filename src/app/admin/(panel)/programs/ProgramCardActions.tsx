"use client";

import { ArrowLeft, ArrowRight, Eye, EyeOff, Trash2 } from "lucide-react";
import ActionButton from "../../_components/ActionButton";
import { deleteProgram, moveProgram, setProgramVisibility } from "./actions";

const iconButton =
  "grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900";

/** Order, show/hide and delete buttons for one programme card. */
export default function ProgramCardActions({
  slug,
  title,
  published,
  first,
  last,
}: {
  slug: string;
  title: string;
  published: boolean;
  first: boolean;
  last: boolean;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <ActionButton action={moveProgram.bind(null, slug, -1)} disabled={first} label="Move earlier" className={iconButton}>
        <ArrowLeft className="size-4" />
      </ActionButton>
      <ActionButton action={moveProgram.bind(null, slug, 1)} disabled={last} label="Move later" className={iconButton}>
        <ArrowRight className="size-4" />
      </ActionButton>
      <ActionButton
        action={setProgramVisibility.bind(null, slug, !published)}
        label={published ? "Hide from website" : "Show on website"}
        className={iconButton}
      >
        {published ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
      </ActionButton>
      <ActionButton
        action={deleteProgram.bind(null, slug)}
        confirm={`Delete “${title}” and its photos? This cannot be undone.`}
        label="Delete programme"
        className={`${iconButton} hover:text-red-600`}
      >
        <Trash2 className="size-4" />
      </ActionButton>
    </div>
  );
}
