"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import type { FieldDef } from "@/lib/landing";
import { buttonClass, inputClass } from "../../_components/form";

type Pair = { top: string; bottom: string };

const iconButton =
  "grid size-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-30 disabled:hover:bg-transparent";

function Counter({ length, max }: { length: number; max: number }) {
  return (
    <span className={`text-xs tabular-nums ${length > max * 0.9 ? "font-semibold text-brand-orange" : "text-slate-400"}`}>
      {length}/{max}
    </span>
  );
}

/** One field of a landing page section, built from its definition in lib/landing.ts. */
export default function FieldEditor({
  field,
  value,
  onChange,
}: {
  field: FieldDef;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const labelRow = (len?: number) => (
    <span className="mb-1.5 flex items-baseline justify-between gap-3">
      <span className="text-sm font-bold text-navy-900">{field.label}</span>
      {len !== undefined && "max" in field && field.kind !== "list" && field.kind !== "pairs" && (
        <Counter length={len} max={field.max} />
      )}
    </span>
  );
  const hint = field.hint && <span className="mt-1 block text-sm text-slate-500">{field.hint}</span>;

  if (field.kind === "text") {
    const v = String(value ?? "");
    return (
      <label className="block">
        {labelRow(v.length)}
        <input value={v} maxLength={field.max} onChange={(e) => onChange(e.target.value)} className={inputClass} />
        {hint}
      </label>
    );
  }

  if (field.kind === "textarea") {
    const v = String(value ?? "");
    return (
      <label className="block">
        {labelRow(v.length)}
        <textarea
          value={v}
          rows={field.rows ?? 3}
          maxLength={field.max}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} resize-y`}
        />
        {hint}
      </label>
    );
  }

  if (field.kind === "list") {
    const items = (Array.isArray(value) ? value : []) as string[];
    const set = (next: string[]) => onChange(next);
    const move = (i: number, step: -1 | 1) => {
      const next = [...items];
      [next[i], next[i + step]] = [next[i + step], next[i]];
      set(next);
    };
    return (
      <fieldset>
        <legend className="mb-1.5 text-sm font-bold text-navy-900">{field.label}</legend>
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li key={i} className="flex items-center gap-1">
              <input
                value={item}
                maxLength={field.max}
                aria-label={`${field.label} ${i + 1}`}
                onChange={(e) => set(items.map((x, j) => (j === i ? e.target.value : x)))}
                className={inputClass}
              />
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className={iconButton} aria-label="Move up">
                <ArrowUp className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === items.length - 1}
                className={iconButton}
                aria-label="Move down"
              >
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => set(items.filter((_, j) => j !== i))}
                disabled={items.length <= field.minItems}
                className={`${iconButton} hover:text-red-600`}
                aria-label="Remove"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={() => set([...items, ""])}
            disabled={items.length >= field.maxItems}
            className={`${buttonClass.secondary} px-4 py-2`}
          >
            <Plus className="size-4" /> {field.addLabel ?? "Add"}
          </button>
          <span className="text-xs text-slate-400">
            Up to {field.maxItems}, {field.max} characters each
          </span>
        </div>
        {hint}
      </fieldset>
    );
  }

  const rows = (Array.isArray(value) ? value : []) as Pair[];
  const setRow = (i: number, part: keyof Pair, v: string) =>
    onChange(rows.map((r, j) => (j === i ? { ...r, [part]: v } : r)));
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-bold text-navy-900">{field.label}</legend>
      <ul className="space-y-2">
        {rows.map((r, i) => (
          <li key={i} className="grid grid-cols-2 gap-2">
            <input
              value={r.top}
              maxLength={field.max}
              onChange={(e) => setRow(i, "top", e.target.value)}
              aria-label={`Box ${i + 1}: ${field.labels[0]}`}
              placeholder={field.labels[0]}
              className={inputClass}
            />
            <input
              value={r.bottom}
              maxLength={field.max}
              onChange={(e) => setRow(i, "bottom", e.target.value)}
              aria-label={`Box ${i + 1}: ${field.labels[1]}`}
              placeholder={field.labels[1]}
              className={inputClass}
            />
          </li>
        ))}
      </ul>
      {hint}
    </fieldset>
  );
}
