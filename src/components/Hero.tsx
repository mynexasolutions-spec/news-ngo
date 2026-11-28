import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarCheck, FileCheck, Heart, Landmark, Users } from "lucide-react";
import { photos } from "@/lib/data";

const badges = [
  { icon: CalendarCheck, top: "Established", bottom: "in 2015" },
  { icon: FileCheck, top: "12A", bottom: "Registered" },
  { icon: BadgeCheck, top: "80G", bottom: "Certified" },
  { icon: Users, top: "NGO Darpan", bottom: "Registered" },
  { icon: Landmark, top: "CSR-1", bottom: "Certified" },
];

export default function Hero() {
  return (
    <section id="home" className="relative pt-[72px]">
      <div className="relative overflow-hidden bg-navy-900">
        {/* Photo */}
        <div className="absolute inset-0 lg:left-[38%]">
          <Image
            src={photos.hero}
            alt="Young women celebrating with their NEWS course certificates"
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
              <span className="size-2 rounded-full bg-brand-orange" /> NEWS NGO · Since 2015
            </span>
            <h1 className="mt-6 font-display text-4xl leading-[1.1] font-extrabold text-white sm:text-5xl lg:text-6xl">
              Education &amp; Skills for a{" "}
              <span className="bg-gradient-to-r from-brand-orange to-amber-400 bg-clip-text text-transparent">
                Better Tomorrow
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-para text-white">
              Empowering underprivileged youth, women and communities across Delhi NCR through
              education, skill training, healthcare and social development.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/donate"
                className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-7 py-3.5 font-bold text-white shadow-xl shadow-brand-orange/30 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark"
              >
                <Heart className="size-5 fill-white" /> Donate Now
              </Link>
              <Link
                href="#programs"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-bold text-navy-900 transition hover:-translate-y-0.5 hover:bg-brand-blue-soft"
              >
                Our Programs <ArrowRight className="size-5" />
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
