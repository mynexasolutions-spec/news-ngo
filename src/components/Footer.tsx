import Image from "next/image";
import Link from "next/link";
import { Heart, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./ui";
import { navLinks, offices, org, photos, programHref, programs } from "@/lib/data";

export function DonateCTA() {
  return (
    <section id="donate" className="py-10 sm:py-14">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[2rem] bg-navy-900 shadow-2xl" data-reveal>
          <Image
            src={photos.env4}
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
                Be a Part of <span className="text-brand-orange">Positive Change</span>
              </h2>
              <p className="mt-5 max-w-xl text-para text-white">
                Your support funds free education, skill training, hygiene kits and green drives for
                families who need them most. Donations are eligible for tax exemption under
                Section 80G of the Income Tax Act.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              <Link
                href="/donate"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-8 py-4 text-lg font-bold text-white shadow-xl shadow-brand-orange/40 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark"
              >
                <Heart className="size-5 fill-white" /> Donate Now
              </Link>
              <a
                href={`tel:${org.phones[0].replace(/[^+\d]/g, "")}`}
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

export default function Footer() {
  const year = 2026;
  return (
    <footer className="relative mt-10 overflow-hidden bg-navy-950 text-white">
      <div aria-hidden className="h-1.5 bg-gradient-to-r from-brand-orange via-amber-400 to-brand-blue" />
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.4fr]">
        <div>
          <Link href="/" className="inline-block rounded-2xl bg-white px-4 py-3">
            <Logo className="max-h-12" />
          </Link>
          <p className="mt-5 max-w-xs text-base leading-relaxed text-white">
            A Delhi-based registered NGO working since 2015 for education, skill development,
            women empowerment, health and the environment.
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-sm font-semibold">
            {["12A", "80G", "NGO Darpan", "CSR-1"].map((b) => (
              <span key={b} className="rounded-full bg-white/10 px-3 py-1">{b}</span>
            ))}
          </div>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold">Quick Links</h3>
          <ul className="mt-5 space-y-3 text-base text-white">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-brand-orange">{l.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/donate" className="hover:text-brand-orange">Donate</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-lg font-bold">Programs</h3>
          <ul className="mt-5 space-y-3 text-base text-white">
            {programs.map((p) => (
              <li key={p.key}>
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
                {offices[0].address}
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand-orange" />
              <span>{org.phones.join(", ")}</span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-brand-orange" />
              <a href={`mailto:${org.email}`} className="break-all hover:text-brand-orange">{org.email}</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 pt-6 pb-40 text-sm sm:pr-20 sm:pb-6 text-white sm:flex-row">
          <p>© {year} Nice Education Welfare Society (NEWS NGO). All rights reserved.</p>
          <p>Reg. No. S-E/629/Distt. South-East/2015</p>
        </div>
      </div>
    </footer>
  );
}
