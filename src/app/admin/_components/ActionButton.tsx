"use client";

import { useTransition, type ReactNode } from "react";

export type ActionResult = { error?: string } | void;

/** Runs a bound server action on click, with an optional confirm step. */
export default function ActionButton({
  action,
  confirm,
  children,
  className,
  label,
  disabled,
}: {
  action: () => Promise<ActionResult>;
  confirm?: string;
  children: ReactNode;
  className?: string;
  /** Accessible name for icon-only buttons. */
  label?: string;
  disabled?: boolean;
}) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={pending || disabled}
      className={`${className ?? ""} disabled:cursor-not-allowed disabled:opacity-40`}
      onClick={() => {
        if (confirm && !window.confirm(confirm)) return;
        start(async () => {
          const res = await action();
          if (res && res.error) window.alert(res.error);
        });
      }}
    >
      {children}
    </button>
  );
}
