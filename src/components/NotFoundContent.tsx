import Link from "next/link";
import PageTransition from "@/components/PageTransition";

/** 404 body, shared by the site-level and root-level not-found pages. */
export default function NotFoundContent() {
  return (
    <PageTransition>
      <main className="bg-slate-50 pt-[72px]">
        <div className="container-x flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
          <p className="font-display text-7xl font-bold text-brand-orange sm:text-8xl">404</p>
          <h1 className="mt-4 font-display text-3xl font-bold text-navy-900 sm:text-4xl">Page not found</h1>
          <p className="mt-4 max-w-md text-para text-ink">
            The page you are looking for doesn&apos;t exist or has moved.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="rounded-full bg-brand-orange px-7 py-3.5 text-base font-bold text-white transition hover:bg-brand-orange-dark"
            >
              Go to Home
            </Link>
            <Link
              href="/programs"
              className="rounded-full border-2 border-navy-900 px-7 py-3 text-base font-bold text-navy-900 transition hover:bg-navy-900 hover:text-white"
            >
              Our Programmes
            </Link>
          </div>
        </div>
      </main>
    </PageTransition>
  );
}
