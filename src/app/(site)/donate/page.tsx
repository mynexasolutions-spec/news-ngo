import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import {
  BadgeCheck,
  BookOpen,
  Building2,
  HandHeart,
  HeartPulse,
  Laptop,
  Mail,
  Phone,
  Sprout,
  UserRound,
  Users,
} from "lucide-react";
import PageBanner from "@/components/PageBanner";
import { Legal } from "@/components/Partners";
import { SectionHeading } from "@/components/ui";
import { telHref } from "@/lib/data";
import { getSettings, getSitePhotos, getStats } from "@/lib/content";
import PageTransition from "@/components/PageTransition";
import WhatsAppIcon from "@/components/WhatsAppIcon";

export const metadata: Metadata = pageMeta(
  "Donate | NEWS NGO",
  "Support Nice Education Welfare Society (NEWS NGO). Donations are eligible for tax exemption under Section 80G. Give, partner through CSR, or volunteer.",
  "/donate",
);

const impact = [
  { icon: Laptop, title: "Skill training for youth", text: "Job-oriented courses like BPO, BFSI, Retail and Office Executive, with placement support." },
  { icon: UserRound, title: "Livelihoods for women", text: "Sewing, fashion designing and beautician training so women can earn on their own." },
  { icon: BookOpen, title: "Learning for children", text: "Remedial classes for Class 1–5 students from government schools." },
  { icon: HeartPulse, title: "Hygiene for families", text: "Soap, sanitary pads, toothbrushes, masks and awareness sessions for families in need." },
  { icon: Sprout, title: "A greener tomorrow", text: "Tree plantation drives, cleanliness drives and school awareness campaigns." },
];

export default async function DonatePage() {
  const [photos, { org, whatsappNumber, registrations }, stats] = await Promise.all([
    getSitePhotos(),
    getSettings(),
    getStats(),
  ]);
  const reg = (title: string) => registrations.find((r) => r.title === title)?.value;
  const tel = telHref(org.phones[0]);
  const wa = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello ${org.short}, I would like to make a donation.`)}`;
  const mail = `mailto:${org.email}?subject=${encodeURIComponent(`I would like to donate to ${org.short}`)}`;

  const ways = [
    {
      icon: HandHeart,
      title: "Make a donation",
      text: "Call, WhatsApp or email us and our team will share the donation details and send your 80G receipt.",
      cta: { label: "Donate via WhatsApp", href: wa, external: true },
    },
    {
      icon: Building2,
      title: "CSR partnership",
      text: `We are registered for CSR activities${reg("CSR-1") ? ` (CSR-1: ${reg("CSR-1")})` : ""}. Partner with us to run a programme in your community.`,
      cta: { label: "Email for CSR", href: `mailto:${org.email}?subject=${encodeURIComponent(`CSR partnership with ${org.short}`)}`, external: false },
    },
    {
      icon: Users,
      title: "Volunteer with us",
      text: "Give your time: teach children, mentor trainees, or join a health camp or plantation drive.",
      cta: { label: "Call us", href: tel, external: false },
    },
  ];

  return (
    <>
      <PageTransition>
      <main>
        <PageBanner title="Donate & Support Our Work" crumbs={[{ label: "Donate" }]} image={photos.banner_donate}>
          Every contribution helps a child learn, a young person find work, and a family live a
          healthier life. All donations are eligible for tax exemption under Section 80G.
        </PageBanner>

        {/* What your support does */}
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <SectionHeading
              eyebrow="Where your money goes"
              title="What your support"
              highlight="makes possible"
              subtitle="Your donation goes directly into our five programmes across Delhi NCR, Faridabad and Aligarh."
            />
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {impact.map(({ icon: Icon, title, text }, i) => (
                <li
                  key={title}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${(i % 3) * 70}ms` }}
                  className="rounded-3xl bg-white p-7 shadow-[0_10px_40px_-20px_rgba(10,31,77,0.35)] ring-1 ring-slate-100 transition hover:-translate-y-1"
                >
                  <span className="grid size-14 place-items-center rounded-2xl bg-brand-orange text-white shadow-lg shadow-brand-orange/25">
                    <Icon className="size-7" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-navy-900">{title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-ink">{text}</p>
                </li>
              ))}
              <li
                data-reveal
                className="relative min-h-64 overflow-hidden rounded-3xl shadow-xl"
              >
                <Image src={photos.donate_photo} alt={photos.donate_photo.alt ?? ""} fill placeholder="blur" sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-900/30 to-transparent" />
                <p className="absolute inset-x-6 bottom-6 font-display text-xl font-bold text-white">
                  {stats.yearsLabel} years of work with underprivileged communities
                </p>
              </li>
            </ul>
          </div>
        </section>

        {/* Ways to give */}
        <section className="bg-slate-50 py-16 sm:py-24">
          <div className="container-x">
            <SectionHeading eyebrow="Get involved" title="Ways to" highlight="support us" />
            <ul className="mt-12 grid gap-6 lg:grid-cols-3">
              {ways.map(({ icon: Icon, title, text, cta }, i) => (
                <li
                  key={title}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}
                  className="flex flex-col rounded-3xl bg-white p-7 ring-1 ring-slate-100 sm:p-8"
                >
                  <span className="grid size-14 place-items-center rounded-2xl bg-navy-900 text-white">
                    <Icon className="size-7" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold text-navy-900">{title}</h3>
                  <p className="mt-3 flex-1 text-para text-ink">{text}</p>
                  <a
                    href={cta.href}
                    {...(cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="mt-6 inline-flex items-center justify-center rounded-full bg-brand-orange px-6 py-3.5 text-base font-bold text-white transition hover:bg-brand-orange-dark"
                  >
                    {cta.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 80G + direct contact */}
        <section className="py-16 sm:py-24">
          <div className="container-x">
            <div className="grid overflow-hidden rounded-[2rem] bg-navy-900 text-white shadow-2xl lg:grid-cols-2" data-reveal>
              <div className="p-8 sm:p-12">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold">
                  <BadgeCheck className="size-4 text-brand-orange" /> 80G Tax Benefit
                </span>
                <h2 className="mt-5 font-display text-3xl leading-tight font-bold sm:text-4xl">
                  Save tax while you <span className="text-brand-orange">give</span>
                </h2>
                <p className="mt-4 text-para text-white">
                  {org.name} is registered under Section 12A and Section 80G of the Income Tax
                  Act{reg("80G") ? ` (80G: ${reg("80G")})` : ""}. Ask us for your 80G receipt when you
                  donate.
                </p>
              </div>
              <div className="flex flex-col justify-center gap-3 bg-white/5 p-8 sm:p-12">
                <p className="font-display text-xl font-bold">Talk to us about donating</p>
                <a href={tel} className="inline-flex items-center gap-3 rounded-2xl bg-brand-orange px-5 py-4 text-base font-bold transition hover:bg-brand-orange-dark sm:text-lg">
                  <Phone className="size-5 shrink-0" />
                  <span className="flex flex-col sm:flex-row sm:gap-2">
                    {org.phones.map((ph) => (
                      <span key={ph}>{ph}</span>
                    ))}
                  </span>
                </a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 rounded-2xl bg-[#25D366] px-5 py-4 text-base font-bold sm:text-lg transition hover:bg-[#1ebe5b]">
                  <WhatsAppIcon className="size-5 shrink-0" />
                  WhatsApp us
                </a>
                <a href={mail} className="inline-flex min-w-0 items-center gap-3 rounded-2xl border border-white/20 px-5 py-4 text-base font-bold break-words transition sm:text-lg hover:bg-white hover:text-navy-900">
                  <Mail className="size-5 shrink-0" /> {org.email}
                </a>
              </div>
            </div>
          </div>
        </section>

        <div className="pb-10">
          <Legal />
        </div>
      </main>
      </PageTransition>
    </>
  );
}
