import Link from "next/link";
import { ArrowRight, FileBadge, FileCheck, FileText, Handshake, Landmark, ScrollText, ShieldCheck } from "lucide-react";
import { getLanding, getPartners, getSettings } from "@/lib/content";
import { PartnersView } from "./landing-views";
import PartnerContact from "./PartnerContact";
import { SectionHeading } from "./ui";

export async function Partners() {
  const [landing, partners, { org, whatsappNumber }] = await Promise.all([getLanding(), getPartners(), getSettings()]);
  return (
    <>
      <PartnersView c={landing.partners} partners={partners} />
      {/* Shown even before any partner logo is added. */}
      <section className={partners.length ? "pb-16 sm:pb-20" : "py-16 sm:py-20"}>
        <div className="container-x">
          <div
            className="flex flex-col gap-6 rounded-3xl bg-white p-6 shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100 sm:p-8 lg:flex-row lg:items-center lg:justify-between"
            data-reveal
          >
            <div className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-blue-soft text-brand-blue">
                <Handshake className="size-6" />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-navy-900">Become a partner</h3>
                <p className="mt-1 max-w-md text-base text-ink">
                  CSR partners and institutions: write to us or call to discuss a collaboration.
                </p>
              </div>
            </div>
            <PartnerContact email={org.email} phones={org.phones} whatsappNumber={whatsappNumber} orgShort={org.short} />
          </div>
        </div>
      </section>
    </>
  );
}

const regStyles = [
  { icon: ScrollText, card: "bg-blue-50 ring-blue-100", icon_: "text-blue-600" },
  { icon: FileText, card: "bg-orange-50 ring-orange-100", icon_: "text-brand-orange" },
  { icon: FileCheck, card: "bg-violet-50 ring-violet-100", icon_: "text-violet-600" },
  { icon: FileBadge, card: "bg-green-50 ring-green-100", icon_: "text-green-600" },
  { icon: ShieldCheck, card: "bg-pink-50 ring-pink-100", icon_: "text-pink-600" },
  { icon: Landmark, card: "bg-sky-50 ring-sky-100", icon_: "text-sky-600" },
];

/** `viewAll` adds a button to the Policy & Compliance page, for use on other pages. */
export async function Legal({ viewAll = false }: { viewAll?: boolean }) {
  const { org, registrations } = await getSettings();
  return (
    <section className="py-6 sm:py-10">
      <div className="container-x">
        <div className="rounded-[2rem] bg-gradient-to-br from-brand-blue-soft via-white to-brand-orange-soft px-5 py-14 ring-1 ring-slate-100 sm:px-10">
          <SectionHeading
            eyebrow="Transparency"
            title="Legal &"
            highlight="Registration"
            subtitle={`All donations to ${org.name} are eligible for tax exemption under Section 80G of the Income Tax Act.`}
          />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {registrations.map((r, i) => {
              const s = regStyles[i % regStyles.length];
              const Icon = s.icon;
              return (
                <li
                  key={r.title}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${i * 60}ms` }}
                  className={`flex items-start gap-4 rounded-2xl p-5 ring-1 ${s.card} transition hover:-translate-y-1 hover:shadow-lg`}
                >
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white shadow-sm">
                    <Icon className={`size-6 ${s.icon_}`} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold text-navy-900">{r.title}</p>
                    <p className="text-sm text-ink">{r.sub}</p>
                    <p className="mt-2 font-mono text-base font-semibold break-words text-ink">{r.value}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          {viewAll && (
            <div className="mt-10 text-center">
              <Link
                href="/compliance"
                className="inline-flex items-center gap-2 rounded-full bg-brand-orange px-7 py-3 text-base font-bold text-white transition hover:bg-brand-orange-dark"
              >
                View All <ArrowRight className="size-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
