import Image from "next/image";
import { Award, Building2, CheckCircle2, GraduationCap, HandHeart, Handshake, Layers, Sprout } from "lucide-react";
import certificate from "@/assets/photos/certificate.jpg";
import { photos } from "@/lib/data";

const stats = [
  { icon: Award, value: "10+", label: "Years of Service", text: "Working for communities since 2015" },
  { icon: Layers, value: "5", label: "Focused Programmes", text: "Skills, women, education, health & environment" },
  { icon: Building2, value: "4", label: "Offices", text: "Delhi, Faridabad (Haryana) & Aligarh (U.P.)" },
  { icon: Handshake, value: "6", label: "Partner Organisations", text: "Skilling and development partners" },
];

const pillars = [
  { icon: GraduationCap, label: "Skill Training" },
  { icon: HandHeart, label: "Community Empowerment" },
  { icon: Sprout, label: "Sustainable Development" },
];

export function ImpactStrip() {
  return (
    <section className="py-10 sm:py-14">
      <div className="container-x">
        <div
          className="relative overflow-hidden rounded-[2rem] bg-navy-900 px-6 py-12 text-white shadow-2xl shadow-navy-900/30 sm:px-10 sm:py-14 lg:px-14"
          data-reveal
        >
          {/* Background photo + overlays */}
          <Image
            src={photos.g9}
            alt=""
            fill
            placeholder="blur"
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="object-cover opacity-15"
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-br from-navy-950/90 via-navy-900/85 to-navy-800/90" />
          <div aria-hidden className="absolute -top-24 -right-24 size-72 rounded-full bg-brand-orange/25 blur-3xl" />
          <div aria-hidden className="absolute -bottom-28 -left-20 size-72 rounded-full bg-brand-blue/20 blur-3xl" />

          <div className="relative">
            {/* Heading row */}
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-xl">
                <p className="text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">Our Impact</p>
                <h2 className="mt-3 font-display text-3xl leading-tight font-bold sm:text-4xl">
                  A decade of change on the ground
                </h2>
                <span className="mt-4 block h-1 w-14 rounded-full bg-brand-orange" />
              </div>
              <ul className="flex flex-wrap gap-2 lg:justify-end">
                {pillars.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur"
                  >
                    <Icon className="size-4 text-brand-orange" /> {label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Stat cards */}
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {stats.map(({ icon: Icon, value, label, text }, i) => (
                <li
                  key={label}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${i * 80}ms` }}
                  className="group rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-brand-orange/50 hover:bg-white/[0.11] sm:p-6"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-brand-orange text-white shadow-lg shadow-brand-orange/30 sm:size-12">
                    <Icon className="size-5 sm:size-6" />
                  </span>
                  <p className="mt-4 font-display text-4xl leading-none font-bold tracking-tight sm:mt-6 sm:text-5xl">{value}</p>
                  <p className="mt-2 text-base leading-snug font-semibold sm:mt-3 sm:text-lg">{label}</p>
                  <p className="mt-1 hidden text-base leading-relaxed text-white sm:block">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function RealChange() {
  const points = [
    "Youth skill development & job placement support",
    "Women self-reliance through vocational training",
    "Stronger learning foundations for young children",
    "Healthier, greener communities",
  ];
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <div aria-hidden className="absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-l from-brand-orange-soft to-transparent lg:block" />
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-lg" data-reveal>
          <div className="absolute -top-5 -left-5 h-full w-full rotate-[-4deg] rounded-[2rem] bg-brand-orange" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-8 border-white shadow-2xl sm:aspect-square">
            <Image
              src={photos.remedial1}
              alt="Children learning together in a NEWS remedial class"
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
              <p className="text-base font-bold text-navy-900">Classes 1 to 5</p>
              <p className="text-sm text-ink">Remedial learning support</p>
            </div>
          </div>
        </div>

        <div data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
          <p className="mb-3 text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">Why it matters</p>
          <h2 className="font-display text-3xl leading-tight font-bold text-navy-900 sm:text-5xl">
            Creating <br />
            <span className="text-brand-orange">Real Change</span>
          </h2>
          <p className="mt-5 max-w-lg text-para text-ink">
            From classrooms to communities, we believe every person deserves the chance to learn,
            grow and build a dignified future. Our work bridges the gap between education and
            employment.
          </p>
          <ul className="mt-8 space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-para font-semibold text-ink">
                <CheckCircle2 className="size-6 shrink-0 fill-brand-orange text-white" />
                {p}
              </li>
            ))}
          </ul>
          <div className="mt-10 grid grid-cols-3 gap-3">
            {[photos.g7, photos.health3, photos.env4].map((img, i) => (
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

export function Recognition() {
  return (
    <section className="bg-navy-950 py-20 text-white sm:py-24">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
        <div data-reveal>
          <p className="mb-3 text-sm font-bold tracking-[0.18em] text-brand-orange uppercase">Award &amp; Recognition</p>
          <h2 className="font-display text-3xl leading-tight font-bold sm:text-4xl">
            Recognised for promoting the <span className="text-brand-orange">Skill India Mission</span>
          </h2>
          <p className="mt-5 text-para text-white">
            On 9 July 2019, IL&amp;FS Institute of Skills (IIS), Delhi presented Nice Education
            Welfare Society with a Certificate of Association for promoting the Skill India
            Mission through its community engagement activities.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <span className="rounded-full bg-white/10 px-4 py-2 text-base font-semibold">IL&amp;FS Institute of Skills</span>
            <span className="rounded-full bg-white/10 px-4 py-2 text-base font-semibold">NSDC · Skill India</span>
            <span className="rounded-full bg-brand-orange px-4 py-2 text-base font-semibold">09 July 2019</span>
          </div>
        </div>
        <div className="relative" data-reveal style={{ ["--reveal-delay" as string]: "120ms" }}>
          <div aria-hidden className="absolute inset-6 rounded-3xl bg-brand-orange/40 blur-3xl" />
          <div className="relative rotate-1 overflow-hidden rounded-2xl border-[10px] border-white bg-white shadow-2xl transition hover:rotate-0">
            <Image
              src={certificate}
              alt="Certificate of Association presented to Nice Education Welfare Society by IL&FS Institute of Skills"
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
