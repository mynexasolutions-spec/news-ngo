import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { pageMeta } from "@/lib/seo";
import { getBlogs } from "@/lib/content";
import { blogHref, formatBlogDate } from "@/lib/blogs";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = pageMeta(
  "Blog | NEWS NGO",
  "Stories, updates and news from Nice Education Welfare Society (NEWS NGO) and the communities we work with.",
  "/blog",
);

export default async function BlogPage() {
  const blogs = await getBlogs();
  return (
    <PageTransition>
      <main>
        {/* The top padding clears the fixed header. */}
        <section className="bg-slate-50 pt-[72px]">
          <div className="container-x py-12 sm:py-16">
            <p className="text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">Blog</p>
            <h1 className="mt-3 max-w-3xl font-display text-3xl leading-tight font-bold text-navy-900 sm:text-5xl">
              Stories &amp; <span className="text-brand-orange">updates</span>
            </h1>
            <p className="mt-4 max-w-2xl text-para text-ink">News from our centres, programmes and the people we work with.</p>
          </div>
        </section>

        <section className="py-12 pb-20 sm:pb-28">
          <div className="container-x">
            {blogs.length === 0 ? (
              <p className="rounded-3xl bg-slate-50 px-6 py-16 text-center text-para text-ink ring-1 ring-slate-100">
                Our first posts are coming soon. Please check back later.
              </p>
            ) : (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {blogs.map((b, i) => (
                  <li key={b.id} data-reveal style={{ ["--reveal-delay" as string]: `${(i % 3) * 60}ms` }}>
                    <Link
                      href={blogHref(b)}
                      className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100 transition hover:-translate-y-1"
                    >
                      <span className="relative block aspect-[16/9] overflow-hidden">
                        <Image
                          src={b.cover}
                          alt=""
                          fill
                          placeholder="blur"
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      </span>
                      <span className="flex flex-1 flex-col p-6">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-orange">
                          <CalendarDays className="size-4" /> {formatBlogDate(b.publishedOn)}
                        </span>
                        <span className="mt-2 font-display text-xl font-bold text-navy-900 group-hover:text-brand-orange">
                          {b.title}
                        </span>
                        {b.summary && <span className="mt-2 line-clamp-3 flex-1 text-base text-ink">{b.summary}</span>}
                        <span className="mt-4 inline-flex items-center gap-1.5 text-base font-bold text-navy-900">
                          Read more <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </PageTransition>
  );
}
