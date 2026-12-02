import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { absoluteUrl, pageMeta, siteUrl } from "@/lib/seo";
import { getBlogs } from "@/lib/content";
import { type Blog, blogHref, formatBlogDate, parseBlogBody } from "@/lib/blogs";
import { JsonLd } from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import { DonateCTA } from "@/components/Footer";
import PageTransition from "@/components/PageTransition";

// Published posts are prerendered; unknown slugs and drafts fall through to notFound() below.
export async function generateStaticParams() {
  const slugs = (await getBlogs()).map((b) => ({ slug: b.slug }));
  // The build needs at least one entry even before any post is published.
  return slugs.length ? slugs : [{ slug: "none" }];
}

const findBlog = async (slug: string) => (await getBlogs()).find((b) => b.slug === slug);

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const b = await findBlog((await params).slug);
  if (!b) return {};
  return pageMeta(`${b.title} | NEWS NGO`, blogDescription(b), blogHref(b), {
    type: "article",
    publishedTime: b.publishedOn,
    image: { ...b.cover, alt: b.title },
  });
}

const blogDescription = (b: Blog) => b.summary || b.body.slice(0, 160);

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const blogs = await getBlogs();
  const b = blogs.find((x) => x.slug === slug);
  if (!b) notFound();

  const { blocks, rest } = parseBlogBody(b.body, b.images);
  const others = blogs.filter((o) => o.id !== b.id).slice(0, 3);

  return (
    <PageTransition>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: b.title,
          description: blogDescription(b),
          image: [absoluteUrl(b.cover.src), ...b.images.map((p) => absoluteUrl(p.src))],
          datePublished: b.publishedOn,
          mainEntityOfPage: absoluteUrl(blogHref(b)),
          author: { "@id": `${siteUrl}/#organization`, "@type": "NGO", name: "NEWS NGO", url: siteUrl },
          publisher: {
            "@type": "NGO",
            name: "NEWS NGO",
            url: siteUrl,
            logo: { "@type": "ImageObject", url: absoluteUrl("/icon.png") },
          },
        }}
      />
      <main>
        <PageBanner title={b.title} crumbs={[{ label: "Blog", href: "/blog" }, { label: b.title }]} image={b.cover}>
          {b.summary}
        </PageBanner>

        <article className="py-12 sm:py-16">
          <div className="container-x max-w-3xl">
            <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-orange">
              <CalendarDays className="size-4" /> {formatBlogDate(b.publishedOn)}
            </p>

            <div className="mt-6 space-y-5">
              {blocks.map((block, i) =>
                block.type === "heading" ? (
                  <h2 key={i} className="pt-4 font-display text-2xl leading-tight font-bold text-navy-900 sm:text-3xl">
                    {block.text}
                  </h2>
                ) : block.type === "photo" ? (
                  <figure key={i} className="relative my-8 aspect-[16/10] overflow-hidden rounded-3xl shadow-lg">
                    <Image
                      src={block.photo}
                      alt={`${b.title}, photo ${block.index}`}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 768px) 768px, 95vw"
                      className="object-cover"
                    />
                  </figure>
                ) : (
                  <p key={i} className="text-para whitespace-pre-line text-ink">
                    {block.text}
                  </p>
                ),
              )}
            </div>

            {rest.length > 0 && (
              <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4">
                {rest.map((photo, i) => (
                  <div key={photo.src} className={`relative overflow-hidden rounded-2xl ${rest.length % 2 && i === 0 ? "col-span-2 aspect-[16/9]" : "aspect-[4/3]"}`}>
                    <Image src={photo} alt={`${b.title}, photo`} fill placeholder="blur" sizes="(min-width: 768px) 384px, 50vw" className="object-cover" />
                  </div>
                ))}
              </div>
            )}

            <Link href="/blog" className="mt-12 inline-flex items-center gap-2 text-base font-bold text-navy-900 hover:text-brand-orange">
              <ArrowLeft className="size-4" /> All posts
            </Link>
          </div>
        </article>

        {others.length > 0 && (
          <section className="bg-slate-50 py-12 sm:py-16">
            <div className="container-x">
              <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">More from our blog</h2>
              <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {others.map((o) => (
                  <li key={o.id}>
                    <Link href={blogHref(o)} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-slate-100">
                      <span className="relative block aspect-[16/9] overflow-hidden">
                        <Image src={o.cover} alt="" fill placeholder="blur" sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover transition duration-500 group-hover:scale-105" />
                      </span>
                      <span className="p-5">
                        <span className="block text-sm font-semibold text-brand-orange">{formatBlogDate(o.publishedOn)}</span>
                        <span className="mt-1 block font-display text-lg font-bold text-navy-900 group-hover:text-brand-orange">{o.title}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <DonateCTA />
      </main>
    </PageTransition>
  );
}
