import Image from "next/image";
import Link from "next/link";
import { BookOpen, CheckCircle2, HeartPulse, Laptop, Sprout, UserRound } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { programHref, programs, type Program, type ProgramKey } from "@/lib/data";
import { SectionHeading } from "./ui";

const icons: Record<ProgramKey, LucideIcon> = {
  skills: Laptop,
  women: UserRound,
  remedial: BookOpen,
  health: HeartPulse,
  env: Sprout,
};

const accents: Record<Program["accent"], { chip: string; soft: string; text: string; ring: string }> = {
  blue: { chip: "bg-brand-blue", soft: "bg-brand-blue-soft", text: "text-brand-blue", ring: "ring-brand-blue/20" },
  orange: { chip: "bg-brand-orange", soft: "bg-brand-orange-soft", text: "text-brand-orange", ring: "ring-brand-orange/20" },
  green: { chip: "bg-green-600", soft: "bg-green-50", text: "text-green-600", ring: "ring-green-600/20" },
  rose: { chip: "bg-rose-500", soft: "bg-rose-50", text: "text-rose-500", ring: "ring-rose-500/20" },
  emerald: { chip: "bg-emerald-600", soft: "bg-emerald-50", text: "text-emerald-600", ring: "ring-emerald-600/20" },
};

export function ProgramsGrid({ heading = true }: { heading?: boolean }) {
  return (
    <section id="programs" className="bg-gradient-to-b from-slate-50 to-white py-20 sm:py-24">
      <div className="container-x">
        {heading && (
          <SectionHeading
            eyebrow="What we do"
            title="Our"
            highlight="Programs"
            subtitle="Five focused programmes that reach children, youth, women and whole communities across Delhi NCR and beyond."
          />
        )}

        <div className={`${heading ? "mt-14" : ""} grid gap-6 sm:grid-cols-2 lg:grid-cols-5`}>
          {programs.map((p, i) => {
            const Icon = icons[p.key];
            return (
              <Link
                key={p.key}
                href={programHref(p)}
                data-reveal
                style={{ ["--reveal-delay" as string]: `${i * 70}ms` }}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_10px_40px_-20px_rgba(10,31,77,0.35)] ring-1 ring-slate-100 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_-20px_rgba(10,31,77,0.45)]"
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

export function ProgramDetails() {
  return (
    <div className="bg-white">
      {programs.map((p, idx) => {
        const Icon = icons[p.key];
        const a = accents[p.accent];
        const reverse = idx % 2 === 1;
        const [main, ...rest] = p.images;
        return (
          <section
            key={p.key}
            id={`program-${p.key}`}
            className={`py-16 sm:py-20 ${idx % 2 === 1 ? "bg-slate-50/70" : ""}`}
          >
            <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              {/* Photo collage */}
              <div className={`${reverse ? "lg:order-2" : ""}`} data-reveal>
                <div className="relative aspect-[16/11] overflow-hidden rounded-3xl shadow-xl">
                  <Image
                    src={main}
                    alt={`${p.title} programme activity`}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 45vw, 95vw"
                    className="object-cover"
                  />
                  <span
                    className={`absolute top-4 left-4 inline-flex items-center gap-2 rounded-full ${a.chip} px-4 py-2 text-sm font-bold text-white shadow-lg`}
                  >
                    <Icon className="size-4" /> {p.short}
                  </span>
                </div>
                <div className={`mt-4 grid gap-4 ${rest.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
                  {rest.map((img, i) => (
                    <div key={i} className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-md">
                      <Image
                        src={img}
                        alt={`${p.title} photo ${i + 2}`}
                        fill
                        placeholder="blur"
                        sizes="(min-width: 1024px) 15vw, 30vw"
                        className="object-cover transition duration-500 hover:scale-110"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Text */}
              <div data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
                <span className={`inline-flex items-center gap-2 rounded-full ${a.soft} px-4 py-1.5 text-sm font-bold tracking-wider uppercase ${a.text}`}>
                  Programme {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-4 font-display text-3xl leading-tight font-bold text-navy-900 sm:text-4xl">
                  {p.title}
                </h2>
                {p.paragraphs.map((t) => (
                  <p key={t.slice(0, 20)} className="mt-4 text-para text-ink">
                    {t}
                  </p>
                ))}
                <div className={`mt-7 rounded-2xl ${a.soft} p-6 ring-1 ${a.ring}`}>
                  <p className="font-display text-base font-bold tracking-wide text-navy-900 uppercase">
                    {p.listTitle}
                  </p>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {p.list.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-base font-medium text-ink">
                        <CheckCircle2 className={`mt-0.5 size-5 shrink-0 ${a.text}`} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href={programHref(p)}
                  className="mt-7 inline-flex items-center justify-center rounded-full bg-brand-orange px-7 py-3 text-base font-bold text-white shadow-lg shadow-brand-orange/25 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark"
                >
                  View Programme
                </Link>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
