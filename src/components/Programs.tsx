import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { programHref, type Program } from "@/lib/data";
import { getLanding, getPrograms } from "@/lib/content";
import { ProgramsGridView, programIcon } from "./landing-views";

const accents: Record<Program["accent"], { chip: string; soft: string; text: string; ring: string }> = {
  blue: { chip: "bg-brand-blue", soft: "bg-brand-blue-soft", text: "text-brand-blue", ring: "ring-brand-blue/20" },
  orange: { chip: "bg-brand-orange", soft: "bg-brand-orange-soft", text: "text-brand-orange", ring: "ring-brand-orange/20" },
  green: { chip: "bg-green-600", soft: "bg-green-50", text: "text-green-600", ring: "ring-green-600/20" },
  rose: { chip: "bg-rose-500", soft: "bg-rose-50", text: "text-rose-500", ring: "ring-rose-500/20" },
  emerald: { chip: "bg-emerald-600", soft: "bg-emerald-50", text: "text-emerald-600", ring: "ring-emerald-600/20" },
};

export async function ProgramsGrid({ heading = true }: { heading?: boolean }) {
  const [landing, programs] = await Promise.all([getLanding(), getPrograms()]);
  return <ProgramsGridView c={landing.programs} programs={programs} heading={heading} />;
}

export async function ProgramDetails() {
  const programs = await getPrograms();
  return (
    <div className="bg-white">
      {programs.map((p, idx) => {
        const Icon = programIcon(p.icon);
        const a = accents[p.accent];
        const reverse = idx % 2 === 1;
        const [main = p.cover, ...rest] = p.images;
        return (
          <section
            key={p.slug}
            id={`program-${p.slug}`}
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
