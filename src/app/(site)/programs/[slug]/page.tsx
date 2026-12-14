import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Heart, Mail, Phone } from "lucide-react";
import PageBanner from "@/components/PageBanner";
import { DonateCTA } from "@/components/Footer";
import { programHref, telHref } from "@/lib/data";
import { getGallery, getPrograms, getSettings } from "@/lib/content";
import PageTransition from "@/components/PageTransition";
import WhatsAppIcon from "@/components/WhatsAppIcon";

// The visible programme pages are prerendered; unknown or hidden slugs fall through to notFound() below.
export async function generateStaticParams() {
  const slugs = (await getPrograms()).map((p) => ({ slug: p.slug }));
  // The build needs at least one entry even if every programme is hidden.
  return slugs.length ? slugs : [{ slug: "none" }];
}

const findProgram = async (slug: string) => (await getPrograms()).find((p) => p.slug === slug);

export async function generateMetadata({ params }: PageProps<"/programs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await findProgram(slug);
  if (!p) return {};
  return pageMeta(`${p.title} | NEWS NGO`, `${p.tagline} ${p.paragraphs[0]}`, programHref(p));
}

export default async function ProgramPage({ params }: PageProps<"/programs/[slug]">) {
  const { slug } = await params;
  const [p, programs, gallery, { org, whatsappNumber }] = await Promise.all([
    findProgram(slug),
    getPrograms(),
    getGallery(),
    getSettings(),
  ]);
  if (!p) notFound();

  // Programme photos first, then matching gallery photos (no duplicates)
  const photoSet = [
    // The cover is already shown above, so leave out its copy if it is also in the photo list.
    ...p.images.filter((img) => img.src !== p.cover.src).map((src) => ({ src, alt: `${p.title} activity` })),
    ...gallery
      .filter((g) => p.galleryCat !== null && g.cat === p.galleryCat && !p.images.some((img) => img.src === g.src.src))
      .map((g) => ({ src: g.src, alt: g.alt })),
  ].slice(0, 9);

  const others = programs.filter((o) => o.slug !== p.slug);
  const tel = telHref(org.phones[0]);

  return (
    <>
      <PageTransition>
      <main>
        <PageBanner
          title={p.title}
          crumbs={[{ label: "Programs", href: "/programs" }, { label: p.short }]}
          image={p.cover}
        >
          {p.tagline}
        </PageBanner>

        {/* Overview + sidebar */}
        <section className="py-16 sm:py-24">
          <div className="container-x grid gap-12 lg:grid-cols-[1fr_360px] lg:gap-14">
            <article>
              <div className="relative aspect-[16/9] overflow-hidden rounded-3xl shadow-xl" data-reveal>
                <Image
                  src={p.cover}
                  alt={`${p.title} programme`}
                  fill
                  preload
                  placeholder="blur"
                  sizes="(min-width: 1024px) 60vw, 95vw"
                  className="object-cover"
                />
              </div>

              <div className="mt-10" data-reveal>
                <p className="text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">About the programme</p>
                <h2 className="mt-3 font-display text-3xl leading-tight font-bold text-navy-900 sm:text-4xl">
                  {p.title}
                </h2>
                <span className="mt-4 block h-1 w-14 rounded-full bg-brand-orange" />
                {p.paragraphs.map((t) => (
                  <p key={t.slice(0, 24)} className="mt-5 text-para text-ink">
                    {t}
                  </p>
                ))}
              </div>

              <div className="mt-10 rounded-3xl bg-brand-orange-soft p-6 ring-1 ring-brand-orange/15 sm:p-8" data-reveal>
                <h3 className="font-display text-xl font-bold text-navy-900">{p.listTitle}</h3>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {p.list.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-base font-medium text-ink">
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-orange" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
              <div className="overflow-hidden rounded-3xl bg-navy-900 p-7 text-white shadow-xl" data-reveal>
                <h3 className="font-display text-2xl font-bold">Support this programme</h3>
                <p className="mt-3 text-base leading-relaxed text-white">
                  Your contribution helps us reach more people through {p.short.toLowerCase()}.
                  Donations are eligible for 80G tax exemption.
                </p>
                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    href="/support-us"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 text-base font-bold text-white transition hover:bg-brand-orange-dark"
                  >
                    <Heart className="size-5 fill-white" /> Donate Now
                  </Link>
                  <a
                    href={tel}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-base font-bold text-white transition hover:bg-white hover:text-navy-900"
                  >
                    <Phone className="size-5" /> {org.phones[0]}
                  </a>
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello ${org.short}, I want to know more about the ${p.title} programme.`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-base font-bold text-white transition hover:bg-white hover:text-navy-900"
                  >
                    <WhatsAppIcon className="size-5" />
                    Ask on WhatsApp
                  </a>
                  <a
                    href={`mailto:${org.email}?subject=${encodeURIComponent(`Enquiry: ${p.title}`)}`}
                    className="inline-flex items-center justify-center gap-2 text-base font-semibold text-white hover:text-brand-orange"
                  >
                    <Mail className="size-5" /> {org.email}
                  </a>
                </div>
              </div>

              {others.length > 0 && (
              <div className="rounded-3xl bg-white p-6 shadow-[0_10px_40px_-20px_rgba(10,31,77,0.35)] ring-1 ring-slate-100" data-reveal>
                <h3 className="font-display text-lg font-bold text-navy-900">Other programmes</h3>
                <ul className="mt-4 space-y-3">
                  {others.map((o) => (
                    <li key={o.slug}>
                      <Link href={programHref(o)} className="group flex items-center gap-4 rounded-2xl p-2 transition hover:bg-slate-50">
                        <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
                          <Image src={o.cover} alt="" fill placeholder="blur" sizes="64px" className="object-cover" />
                        </span>
                        <span className="text-base font-semibold text-ink group-hover:text-brand-orange">{o.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              )}
            </aside>
          </div>
        </section>

        {/* Photos */}
        {photoSet.length > 0 && (
        <section className="bg-slate-50 py-16 sm:py-24">
          <div className="container-x">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" data-reveal>
              <div>
                <p className="text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">From the field</p>
                <h2 className="mt-3 font-display text-3xl font-bold text-navy-900 sm:text-4xl">Programme photos</h2>
              </div>
              <Link
                href="/gallery"
                className="inline-flex shrink-0 items-center justify-center self-start rounded-full bg-brand-orange px-7 py-3 text-base font-bold text-white transition hover:bg-brand-orange-dark sm:self-auto"
              >
                View Full Gallery
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {photoSet.map((ph, i) => (
                <div
                  key={i}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${(i % 3) * 60}ms` }}
                  className={`relative overflow-hidden rounded-2xl shadow-sm ${
                    i === 0 ? "col-span-2 aspect-[16/9] lg:row-span-2 lg:aspect-auto" : "aspect-[4/3]"
                  }`}
                >
                  <Image
                    src={ph.src}
                    alt={ph.alt}
                    fill
                    placeholder="blur"
                    sizes={i === 0 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, 50vw"}
                    className="object-cover transition duration-500 hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
        )}

        <DonateCTA />
      </main>
      </PageTransition>
    </>
  );
}
