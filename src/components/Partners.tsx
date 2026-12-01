import { FileBadge, FileCheck, FileText, Landmark, ScrollText, ShieldCheck } from "lucide-react";
import { getLanding, getPartners, getSettings } from "@/lib/content";
import { PartnersView } from "./landing-views";
import { SectionHeading } from "./ui";

export async function Partners() {
  const [landing, partners] = await Promise.all([getLanding(), getPartners()]);
  return <PartnersView c={landing.partners} partners={partners} />;
}

const regStyles = [
  { icon: ScrollText, card: "bg-blue-50 ring-blue-100", icon_: "text-blue-600" },
  { icon: FileText, card: "bg-orange-50 ring-orange-100", icon_: "text-brand-orange" },
  { icon: FileCheck, card: "bg-violet-50 ring-violet-100", icon_: "text-violet-600" },
  { icon: FileBadge, card: "bg-green-50 ring-green-100", icon_: "text-green-600" },
  { icon: ShieldCheck, card: "bg-pink-50 ring-pink-100", icon_: "text-pink-600" },
  { icon: Landmark, card: "bg-sky-50 ring-sky-100", icon_: "text-sky-600" },
];

export async function Legal() {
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
        </div>
      </div>
    </section>
  );
}
