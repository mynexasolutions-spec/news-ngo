/**
 * Instant placeholder while a programme page loads: the slug comes from the URL, so this
 * shell (same size as PageBanner) shows immediately on navigation instead of blocking.
 */
export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Loading programme">
      <section className="bg-navy-900 pt-[72px]">
        <div className="container-x py-14 sm:py-20 lg:py-24">
          <div className="h-5 w-48 animate-pulse rounded bg-white/15" />
          <div className="mt-5 h-9 w-3/4 max-w-xl animate-pulse rounded-lg bg-white/20 sm:h-12" />
          <div className="mt-5 h-5 w-2/3 max-w-lg animate-pulse rounded bg-white/15" />
        </div>
      </section>
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <div className="aspect-[16/9] w-full animate-pulse rounded-3xl bg-slate-100 lg:w-[calc(100%-400px)]" />
        </div>
      </section>
    </main>
  );
}
