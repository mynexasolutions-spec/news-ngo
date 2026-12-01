import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/15 aria-[invalid=true]:border-red-400";

export function Field({
  label,
  error,
  hint,
  required,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-bold text-navy-900">
        {label}
        {required && <span className="text-brand-orange"> *</span>}
      </span>
      {children}
      {error ? (
        <span className="mt-1 block text-sm font-medium text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-sm text-slate-500">{hint}</span>
      )}
    </label>
  );
}

export const buttonClass = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-orange-dark disabled:opacity-60",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-navy-900 transition hover:border-navy-900 disabled:opacity-60",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60",
};
