"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-slate-200">
      <p className="font-display text-xl font-bold text-navy-900">Something went wrong</p>
      <p className="mx-auto mt-2 max-w-md text-slate-600">
        The page could not load, usually a short connection problem. Nothing was lost. Try again in a moment.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-orange px-6 py-2.5 text-sm font-bold text-white transition hover:bg-brand-orange-dark"
      >
        Try again
      </button>
    </div>
  );
}
