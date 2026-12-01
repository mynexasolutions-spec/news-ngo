"use client";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="bg-slate-50 pt-[72px]">
      <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">Something went wrong</h1>
        <p className="mt-4 max-w-md text-para text-ink">
          This page could not load right now. Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-8 rounded-full bg-brand-orange px-7 py-3.5 text-base font-bold text-white transition hover:bg-brand-orange-dark"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
