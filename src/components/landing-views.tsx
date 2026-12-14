// The landing page sections as plain components: the public pages and the admin's live preview
// render the same code, so what the editor shows is what visitors get. No server-only imports.
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  BadgeCheck,
  BookOpen,
  Briefcase,
  Building2,
  CalendarCheck,
  ChevronDown,
  CheckCircle2,
  Droplets,
  Eye,
  FileCheck,
  GraduationCap,
  HandHeart,
  Heart,
  HeartPulse,
  Landmark,
  Laptop,
  Mail,
  MapPin,
  Phone,
  Quote,
  Sparkles,
  Sprout,
  Stethoscope,
  Target,
  UserRound,
  Users,
  Utensils,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  FACEBOOK_URL,
  INSTAGRAM_URL,
  footerLinks,
  NGO_PARTNER_EMAIL,
  VOLUNTEER_EMAIL,
  programHref,
  telHref,
  type GalleryItem,
  type Partner,
  type Program,
  type ProgramLink,
  type SiteSettings,
} from "@/lib/data";
import type { LandingContent } from "@/lib/landing";
import type { SitePhoto, SitePhotos } from "@/lib/site-photos";
import ContactForm from "./ContactForm";
import FacebookIcon from "./FacebookIcon";
import InstagramIcon from "./InstagramIcon";
import { Logo, SectionHeading } from "./ui";

const HERO_BADGE_ICONS = [CalendarCheck, FileCheck, BadgeCheck, Users, Landmark];

export function HeroView({
  c,
  photo,
  org,
}: {
  c: LandingContent["hero"];
  photo: SitePhoto;
  org: { short: string; founded: number };
}) {
  const badges = c.badges.map((x, i) => ({ icon: HERO_BADGE_ICONS[i] ?? BadgeCheck, ...x }));
  return (
    <section id="home" className="relative pt-[72px]">
      <div className="relative overflow-hidden bg-navy-900">
        {/* Photo */}
        <div className="absolute inset-0 lg:left-[38%]">
          <Image
            src={photo}
            alt={photo.alt ?? ""}
            fill
            preload
            placeholder="blur"
            sizes="(min-width: 1024px) 62vw, 100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/80 to-navy-900/40 lg:bg-gradient-to-r lg:from-navy-900 lg:via-navy-900/40 lg:to-transparent" />
        </div>

        {/* Decorative swoosh */}
        <svg
          aria-hidden
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="absolute right-0 bottom-0 left-0 h-20 w-full sm:h-28"
        >
          <path d="M0 160 C 520 150 980 120 1440 0 L1440 160 Z" fill="#f36f21" />
          <path d="M0 160 C 560 158 1020 135 1440 40 L1440 160 Z" fill="#ffffff" />
        </svg>
        <div
          aria-hidden
          className="absolute top-24 -left-24 size-72 rounded-full bg-brand-blue/20 blur-3xl"
        />

        <div className="container-x relative pt-14 pb-40 sm:pt-20 sm:pb-48 lg:pt-24 lg:pb-52">
          <div className="max-w-xl" data-reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-bold tracking-wider text-white uppercase backdrop-blur">
              <span className="size-2 rounded-full bg-brand-orange" /> {org.short} · Since {org.founded}
            </span>
            <h1 className="mt-6 font-display text-4xl leading-[1.1] font-extrabold text-white sm:text-5xl lg:text-6xl">
              {c.title}{" "}
              <span className="bg-gradient-to-r from-brand-orange to-amber-400 bg-clip-text text-transparent">
                {c.highlight}
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-para text-white">
              {c.text}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/support-us"
                className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-7 py-3.5 font-bold text-white shadow-xl shadow-brand-orange/30 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark"
              >
                <Heart className="size-5 fill-white" /> {c.donateLabel}
              </Link>
              <Link
                href="#programs"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-navy-900 transition hover:-translate-y-0.5 hover:bg-brand-blue-soft"
              >
                {c.programsLabel} <ArrowRight className="size-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Credentials strip */}
      <div className="container-x relative z-10 -mt-24 sm:-mt-28">
        <ul
          className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10 shadow-2xl shadow-navy-900/30 sm:grid-cols-3 lg:grid-cols-5"
          data-reveal
        >
          {badges.map(({ icon: Icon, top, bottom }, i) => (
            <li
              key={top}
              className={`flex items-center gap-3 bg-navy-800 px-5 py-5 text-white sm:px-6 ${
                i === badges.length - 1 ? "col-span-2 justify-center sm:col-span-1 sm:justify-start" : ""
              }`}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10">
                <Icon className="size-6 text-brand-orange" />
              </span>
              <span className="leading-tight">
                <span className="block font-display text-lg font-bold">{top}</span>
                <span className="text-base text-white">{bottom}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AboutView({
  c,
  photos,
  org,
  yearsLabel,
}: {
  c: LandingContent["about"];
  photos: Pick<SitePhotos, "about_main">;
  org: SiteSettings["org"];
  yearsLabel: string;
}) {
  return (
    <section id="about" className="py-20 sm:py-28">
      <div className="container-x">
        {/* Row 1: photo + story, equal height */}
        <div className="grid gap-14 lg:grid-cols-2 lg:items-stretch lg:gap-16">
          {/* Photo collage — stretches to the height of the text column on desktop */}
          <div className="relative pb-6 pl-6" data-reveal>
            <div aria-hidden className="absolute bottom-0 left-0 h-[70%] w-[70%] rounded-3xl bg-brand-orange" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-2xl lg:aspect-auto lg:h-full lg:min-h-[460px]">
              <Image
                src={photos.about_main}
                alt={photos.about_main.alt ?? ""}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 45vw, 95vw"
                className="object-cover"
              />
            </div>
            <div className="absolute top-6 left-0 animate-float rounded-2xl bg-white px-4 py-3 shadow-xl sm:top-8 sm:px-5 sm:py-4">
              <p className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">{yearsLabel}</p>
              <p className="text-sm font-semibold text-ink">{c.yearsCaption}</p>
            </div>
          </div>

          {/* Story */}
          <div className="relative z-10 flex flex-col justify-center" data-reveal style={{ ["--reveal-delay" as string]: "100ms" }}>
            <p className="mb-3 text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">
              {c.eyebrow}
            </p>
            <h2 className="font-display text-3xl leading-tight font-bold text-navy-900 sm:text-4xl">
              {org.name}
            </h2>
            <span className="mt-4 block h-1 w-14 rounded-full bg-brand-orange" />
            <p className="mt-6 text-para text-ink">
              {c.p1}
            </p>
            <p className="mt-4 text-para text-ink">
              {c.p2}
            </p>

            {/* Founder card: the message opens over the content below, so the photo beside it keeps its size */}
            <details className="group relative mt-8 rounded-2xl bg-navy-900 text-white open:rounded-b-none">
              <summary className="flex cursor-pointer list-none flex-col gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between [&::-webkit-details-marker]:hidden">
                <span className="flex items-start gap-4">
                  <Quote className="size-8 shrink-0 text-brand-orange" />
                  <span>
                    <span className="block font-display text-lg font-bold">{org.chief.name}</span>
                    <span className="block text-base text-white">{org.chief.designation}</span>
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/30 px-5 py-2.5 text-base font-bold transition hover:bg-white hover:text-navy-900">
                  {c.founderButton} <ChevronDown className="size-4 transition group-open:rotate-180" />
                </span>
              </summary>
              <p className="absolute inset-x-0 top-full rounded-b-2xl bg-navy-900 px-6 pb-6 shadow-2xl">
                <span className="block border-t border-white/15 pt-5 text-base leading-relaxed whitespace-pre-line">
                  {c.founderMessage}
                </span>
              </p>
            </details>
          </div>
        </div>

        {/* Row 2: vision & mission, full width, equal height */}
        <div className="mt-16 grid gap-6 md:grid-cols-2">
          <div
            className="flex flex-col items-start gap-4 rounded-3xl border border-brand-blue/15 bg-brand-blue-soft p-6 sm:flex-row sm:gap-5 sm:p-8"
            data-reveal
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-brand-blue shadow-sm">
              <Eye className="size-7" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-bold text-navy-900">{c.visionTitle}</h3>
              <p className="mt-2 text-para text-ink">
                {c.visionText}
              </p>
            </div>
          </div>
          <div
            className="flex flex-col items-start gap-4 rounded-3xl border border-brand-orange/15 bg-brand-orange-soft p-6 sm:flex-row sm:gap-5 sm:p-8"
            data-reveal
            style={{ ["--reveal-delay" as string]: "100ms" }}
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-brand-orange shadow-sm">
              <Target className="size-7" />
            </span>
            <div>
              <h3 className="font-display text-2xl font-bold text-navy-900">{c.missionTitle}</h3>
              <p className="mt-2 text-para text-ink">
                {c.missionText}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The icons a programme can use, by the names stored in the database (see lib/program-icons.ts). */
export const programIcons: Record<string, LucideIcon> = {
  laptop: Laptop,
  "user-round": UserRound,
  "book-open": BookOpen,
  "heart-pulse": HeartPulse,
  sprout: Sprout,
  "graduation-cap": GraduationCap,
  "hand-heart": HandHeart,
  users: Users,
  baby: Baby,
  stethoscope: Stethoscope,
  utensils: Utensils,
  briefcase: Briefcase,
  droplets: Droplets,
  sparkles: Sparkles,
};

export const programIcon = (name: string): LucideIcon => programIcons[name] ?? Sparkles;

export function ProgramsGridView({
  c,
  programs,
  heading = true,
}: {
  c: LandingContent["programs"];
  programs: Program[];
  heading?: boolean;
}) {
  return (
    <section id="programs" className="bg-gradient-to-b from-slate-50 to-white py-20 sm:py-24">
      <div className="container-x">
        {heading && (
          <SectionHeading eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} subtitle={c.subtitle} />
        )}

        {/* Five across on large screens like before; any extra cards wrap and stay centred. */}
        <div className={`${heading ? "mt-14" : ""} flex flex-wrap justify-center gap-6`}>
          {programs.map((p, i) => {
            const Icon = programIcon(p.icon);
            return (
              <Link
                key={p.slug}
                href={programHref(p)}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}
                className="group flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_40px_-20px_rgba(10,31,77,0.35)] ring-1 ring-slate-100 transition duration-300 sm:w-[calc((100%_-_1.5rem)/2)] lg:w-[calc((100%_-_6rem)/5)] hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-20px_rgba(10,31,77,0.45)]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={p.cover}
                    alt={p.title}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-900/50 to-transparent" />
                </div>
                <div className="relative flex flex-1 flex-col px-5 pt-9 pb-5">
                  <span className="absolute -top-6 left-5 grid size-12 place-items-center rounded-xl bg-brand-orange text-white shadow-lg">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="font-display text-lg leading-snug font-bold text-navy-900">
                    {p.short}
                  </h3>
                  <p className="mt-2 flex-1 text-base leading-relaxed text-ink">{p.tagline}</p>
                  <span className="mt-5 inline-flex w-full items-center justify-center rounded-full bg-brand-orange px-5 py-2.5 text-base font-bold text-white shadow-md shadow-brand-orange/25 transition group-hover:bg-brand-orange-dark">
                    Learn more
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function RealChangeView({
  c,
  photos,
}: {
  c: LandingContent["change"];
  photos: Pick<SitePhotos, "change_main" | "change_1" | "change_2" | "change_3">;
}) {
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div aria-hidden className="absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-l from-brand-orange-soft to-transparent lg:block" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-lg" data-reveal>
          <div className="absolute -top-5 -left-5 h-full w-full rotate-[-4deg] rounded-[2rem] bg-brand-orange" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl sm:aspect-square">
            <Image
              src={photos.change_main}
              alt={photos.change_main.alt ?? ""}
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -right-3 -bottom-6 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-xl sm:-right-10">
            <span className="grid size-11 place-items-center rounded-xl bg-green-50 text-green-600">
              <GraduationCap className="size-6" />
            </span>
            <div className="leading-tight">
              <p className="text-base font-bold text-navy-900">{c.cardTitle}</p>
              <p className="text-sm text-ink">{c.cardText}</p>
            </div>
          </div>
        </div>

        <div data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
          <p className="mb-3 text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">{c.eyebrow}</p>
          <h2 className="font-display text-3xl leading-tight font-bold text-navy-900 sm:text-5xl">
            {c.title} <br />
            <span className="text-brand-orange">{c.highlight}</span>
          </h2>
          <p className="mt-5 max-w-lg text-para text-ink">
            {c.text}
          </p>
          <ul className="mt-8 space-y-4">
            {c.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-para font-semibold text-ink">
                <CheckCircle2 className="size-6 shrink-0 fill-brand-orange text-white" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-10 grid grid-cols-3 gap-3">
            {[photos.change_1, photos.change_2, photos.change_3].map((img, i) => (
              <div key={i} className="relative aspect-square overflow-hidden rounded-2xl shadow-md">
                <Image src={img} alt="" fill placeholder="blur" sizes="(min-width:1024px) 13vw, 30vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function RecognitionView({ c, photo }: { c: LandingContent["award"]; photo: SitePhoto }) {
  return (
    <section className="bg-navy-950 py-20 text-white sm:py-24">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div data-reveal>
          <p className="mb-3 text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">{c.eyebrow}</p>
          <h2 className="font-display text-3xl leading-tight font-bold sm:text-4xl">
            {c.title} <span className="text-brand-orange">{c.highlight}</span>
          </h2>
          <p className="mt-5 text-para text-white">
            {c.text}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {c.tags.map((t, i) => (
              <span
                key={`${i}-${t}`}
                className={`rounded-full px-4 py-2 text-base font-semibold ${i === c.tags.length - 1 ? "bg-brand-orange" : "bg-white/10"}`}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="relative" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
          <div aria-hidden className="absolute inset-6 rounded-3xl bg-brand-orange/40 blur-3xl" />
          <div className="relative rotate-1 overflow-hidden rounded-2xl border-[10px] border-white bg-white shadow-2xl transition hover:rotate-0">
            <Image
              src={photo}
              alt={photo.alt ?? ""}
              placeholder="blur"
              sizes="(min-width: 1024px) 50vw, 95vw"
              className="h-auto w-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const PREVIEW_COUNT = 8;

/** The photos shown on the home page: those marked "Show on home page" first, then the rest. */
export function pickHomeGallery(gallery: GalleryItem[]): GalleryItem[] {
  return [...gallery.filter((g) => g.featured), ...gallery.filter((g) => !g.featured)].slice(0, PREVIEW_COUNT);
}

export function GalleryPreviewView({ c, photos }: { c: LandingContent["gallery"]; photos: GalleryItem[] }) {
  if (photos.length === 0) return null;
  return (
    <section id="gallery" className="bg-slate-50 py-20 sm:py-28">
      <div className="container-x">
        <SectionHeading eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} subtitle={c.subtitle} />

        <div className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {photos.map((g, i) => (
            <Link
              key={g.id}
              href="/gallery"
              data-reveal
              style={{ ["--reveal-delay" as string]: `${(i % 4) * 60}ms` }}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl shadow-sm"
              aria-label={`${g.alt} – open gallery`}
            >
              <Image
                src={g.src}
                alt={g.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/gallery"
            className="inline-flex items-center justify-center rounded-full bg-brand-orange px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark"
          >
            {c.button}
          </Link>
        </div>
      </div>
    </section>
  );
}

export function PartnersView({ c, partners }: { c: LandingContent["partners"]; partners: Partner[] }) {
  if (partners.length === 0) return null;
  const loop = [...partners, ...partners];
  return (
    <section className="py-20 sm:py-24">
      <div className="container-x">
        <SectionHeading eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} subtitle={c.subtitle} />
      </div>
      <div
        className="relative mt-12 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        data-reveal
      >
        <ul className="flex w-max animate-marquee gap-6 hover:[animation-play-state:paused]">
          {loop.map((p, i) => (
            <li
              key={i}
              aria-hidden={i >= partners.length}
              className="flex h-28 w-56 shrink-0 items-center justify-center rounded-2xl bg-white p-5 shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100 sm:w-64"
            >
              <Image src={p.logo} alt={p.name} sizes="220px" className="max-h-full w-auto object-contain" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function ContactView({
  c,
  settings,
  heading = true,
}: {
  c: LandingContent["contact"];
  settings: Pick<SiteSettings, "org" | "offices" | "whatsappNumber">;
  heading?: boolean;
}) {
  const { org, offices, whatsappNumber } = settings;

  return (
    <section id="contact" className="py-20 sm:py-28">
      <div className="container-x">
        {heading && (
          <SectionHeading eyebrow={c.eyebrow} title={c.title} highlight={c.highlight} subtitle={c.subtitle} />
        )}

        <div className={`${heading ? "mt-14" : ""} grid gap-8 lg:grid-cols-[1.1fr_1fr]`}>
          {/* Info */}
          <div className="space-y-4" data-reveal>
            <div className="grid gap-4 sm:grid-cols-2">
              <a
                href={telHref(org.phones[0])}
                className="group flex items-center gap-4 rounded-2xl bg-navy-900 p-5 text-white transition hover:bg-navy-800"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-orange">
                  <Phone className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-white">Call us</span>
                  {org.phones.map((p) => (
                    <span key={p} className="block text-base font-bold">{p}</span>
                  ))}
                </span>
              </a>
              <a
                href={`mailto:${org.email}`}
                className="flex items-center gap-4 rounded-2xl bg-brand-orange p-5 text-white transition hover:bg-brand-orange-dark"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white/20">
                  <Mail className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-white">Email us</span>
                  <span className="block text-base font-bold break-all">{org.email}</span>
                </span>
              </a>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2">
              {offices.map((o, i) => (
                <li
                  key={o.address}
                  className="flex gap-4 rounded-2xl bg-white p-5 shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100"
                >
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-xl ${
                      i === 0 ? "bg-brand-orange-soft text-brand-orange" : "bg-brand-blue-soft text-brand-blue"
                    }`}
                  >
                    {i === 0 ? <MapPin className="size-5" /> : <Building2 className="size-5" />}
                  </span>
                  <div>
                    <p className="font-display text-base font-bold text-navy-900">{o.label}</p>
                    <p className="text-sm font-semibold text-brand-orange">{o.city}</p>
                    <p className="mt-1.5 text-base leading-relaxed text-ink">{o.address}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="overflow-hidden rounded-2xl ring-1 ring-slate-100">
              <iframe
                title="NEWS NGO head office location"
                src="https://www.google.com/maps?q=Sangam+Vihar,+New+Delhi+110080&output=embed"
                className="h-56 w-full border-0 grayscale-[30%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Form */}
          <ContactForm whatsappNumber={whatsappNumber} orgShort={org.short} />
        </div>
      </div>
    </section>
  );
}

export function DonateCTAView({
  c,
  photo,
  org,
  href = "/support-us",
}: {
  c: LandingContent["donate"];
  photo: SitePhoto;
  org: SiteSettings["org"];
  /** Where the Donate Now button goes; null leaves the button out. */
  href?: string | null;
}) {
  return (
    <section id="donate" className="py-10 sm:py-14">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[2rem] bg-navy-900 shadow-2xl" data-reveal>
          <Image
            src={photo}
            alt=""
            fill
            placeholder="blur"
            sizes="100vw"
            className="object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-900/90 to-navy-900/50" />
          <div className="relative grid gap-8 px-6 py-14 sm:px-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <h2 className="font-display text-3xl leading-tight font-bold text-white sm:text-5xl">
                {c.title} <span className="text-brand-orange">{c.highlight}</span>
              </h2>
              <p className="mt-5 max-w-xl text-para text-white">
                {c.text}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              {href && (
                <Link
                  href={href}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-8 py-4 text-lg font-bold text-white shadow-xl shadow-brand-orange/40 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark"
                >
                  <Heart className="size-5 fill-white" /> Donate Now
                </Link>
              )}
              <a
                href={telHref(org.phones[0])}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-8 py-4 font-bold text-white transition hover:bg-white hover:text-navy-900"
              >
                <Phone className="size-5" /> {org.phones[0]}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FooterView({
  c,
  programs,
  settings,
  year,
}: {
  c: LandingContent["footer"];
  programs: ProgramLink[];
  settings: Pick<SiteSettings, "org" | "offices" | "registrations">;
  year: number;
}) {
  const { org, offices, registrations } = settings;
  const society = registrations.find((r) => r.title.startsWith("Society"));
  return (
    <footer className="relative mt-10 overflow-hidden bg-navy-950 text-white">
      <div aria-hidden className="h-1.5 bg-gradient-to-r from-brand-orange via-amber-400 to-brand-blue" />
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.4fr]">
        <div>
          <Link href="/" className="inline-block rounded-2xl bg-white px-4 py-3">
            <Logo className="max-h-12" />
          </Link>
          <p className="mt-5 max-w-xs text-base leading-relaxed text-white">
            {c.text}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
            {c.badges.map((b) => (
              <span key={b} className="rounded-full bg-white/10 px-3 py-1">{b}</span>
            ))}
          </div>
          <div className="mt-5 flex gap-3">
            {[
              { name: "Facebook", href: FACEBOOK_URL, Icon: FacebookIcon, hover: "hover:bg-[#1877F2]" },
              { name: "Instagram", href: INSTAGRAM_URL, Icon: InstagramIcon, hover: "hover:bg-[#E1306C]" },
            ].map(({ name, href, Icon, hover }) => (
              <a
                key={name}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${org.short} on ${name}`}
                className={`grid size-11 place-items-center rounded-full bg-white/10 text-white transition ${hover}`}
              >
                <Icon className="size-5" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold">Quick Links</h3>
          <ul className="mt-5 space-y-3 text-base text-white">
            {footerLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-brand-orange">{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold">Programs</h3>
          <ul className="mt-5 space-y-3 text-base text-white">
            {programs.map((p) => (
              <li key={p.slug}>
                <Link href={programHref(p)} className="hover:text-brand-orange">{p.title}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold">Get in Touch</h3>
          <ul className="mt-5 space-y-4 text-base text-white">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-orange" />
              <span>
                <span className="block font-semibold text-white">Registered Office</span>
                {offices[0]?.address}
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand-orange" />
              <span>{org.phones.join(", ")}</span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand-orange" />
              <span className="flex min-w-0 flex-col gap-1.5">
                {[...new Set([org.email, NGO_PARTNER_EMAIL, VOLUNTEER_EMAIL])].map((email) => (
                  <a key={email} href={`mailto:${email}`} className="break-all hover:text-brand-orange">{email}</a>
                ))}
              </span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 pt-6 pb-40 text-sm sm:pr-20 sm:pb-6 text-white sm:flex-row">
          <p>© {year} {org.name} ({org.short}). All rights reserved.</p>
          {society && <p>Reg. No. {society.value}</p>}
        </div>
      </div>
    </footer>
  );
}
