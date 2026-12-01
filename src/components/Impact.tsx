import Image from "next/image";
import { Award, Building2, GraduationCap, HandHeart, Handshake, Layers, Sprout } from "lucide-react";
import { getLanding, getSitePhotos, getStats } from "@/lib/content";
import { RealChangeView, RecognitionView } from "./landing-views";

const pillars = [
  { icon: GraduationCap, label: "Skill Training" },
  { icon: HandHeart, label: "Community Empowerment" },
  { icon: Sprout, label: "Sustainable Development" },
];

export async function ImpactStrip() {
  const [photos, s] = await Promise.all([getSitePhotos(), getStats()]);
  const stats = [
    { icon: Award, value: s.yearsLabel, label: "Years of Service", text: `Working for communities since ${s.founded}` },
    { icon: Layers, value: String(s.programs), label: "Focused Programmes", text: "Skills, women, education, health & environment" },
    { icon: Building2, value: String(s.offices), label: "Offices", text: s.officesNote },
    { icon: Handshake, value: String(s.partners), label: "Partner Organisations", text: "Skilling and development partners" },
  ];
  return (
    <section className="py-10 sm:py-14">
      <div className="container-x">
        <div
          className="relative overflow-hidden rounded-[2rem] bg-navy-900 px-6 py-12 text-white shadow-2xl shadow-navy-900/30 sm:px-10 sm:py-14 lg:px-14"
          data-reveal
        >
          {/* Background photo + overlays */}
          <Image
            src={photos.impact_bg}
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

export async function RealChange() {
  const [landing, photos] = await Promise.all([getLanding(), getSitePhotos()]);
  return <RealChangeView c={landing.change} photos={photos} />;
}

export async function Recognition() {
  const [landing, photos] = await Promise.all([getLanding(), getSitePhotos()]);
  return <RecognitionView c={landing.award} photo={photos.certificate} />;
}
