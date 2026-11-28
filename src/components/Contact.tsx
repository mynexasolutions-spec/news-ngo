"use client";

import { useState, type FormEvent } from "react";
import { Building2, Mail, MapPin, Phone, Send } from "lucide-react";
import { offices, org } from "@/lib/data";
import { SectionHeading } from "./ui";

export default function Contact({ heading = true }: { heading?: boolean }) {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const subject = `${f.get("topic")} enquiry from ${f.get("name")}`;
    const body = `Name: ${f.get("name")}\nPhone: ${f.get("phone")}\nEmail: ${f.get("email")}\n\n${f.get("message")}`;
    window.location.href = `mailto:${org.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  const input =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/15";

  return (
    <section id="contact" className="py-20 sm:py-28">
      <div className="container-x">
        {heading && (
          <SectionHeading
            eyebrow="Reach out"
            title="Contact"
            highlight="Us"
            subtitle="Want to volunteer, partner with us, enrol in a course or support our work? We'd love to hear from you."
          />
        )}

        <div className={`${heading ? "mt-14" : ""} grid gap-8 lg:grid-cols-[1.1fr_1fr]`}>
          {/* Info */}
          <div className="space-y-4" data-reveal>
            <div className="grid gap-4 sm:grid-cols-2">
              <a
                href={`tel:${org.phones[0].replace(/[^+\d]/g, "")}`}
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
          <form
            onSubmit={onSubmit}
            className="rounded-3xl bg-white p-6 shadow-[0_20px_60px_-25px_rgba(10,31,77,0.45)] ring-1 ring-slate-100 sm:p-8"
            data-reveal
            style={{ ["--reveal-delay" as string]: "120ms" }}
          >
            <h3 className="font-display text-2xl font-bold text-navy-900">Send us a message</h3>
            <p className="mt-1 text-base text-ink">We usually reply within 1–2 working days.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold text-ink">Full name *</span>
                <input name="name" required autoComplete="name" placeholder="Your name" className={input} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold text-ink">Phone *</span>
                <input name="phone" type="tel" required autoComplete="tel" placeholder="+91" className={input} />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-bold text-ink">Email</span>
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" className={input} />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-bold text-ink">I&apos;m interested in</span>
                <select name="topic" className={input} defaultValue="General">
                  <option>General</option>
                  <option>Donation</option>
                  <option>Volunteering</option>
                  <option>CSR Partnership</option>
                  <option>Course Enrolment</option>
                </select>
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-bold text-ink">Message *</span>
                <textarea name="message" required rows={5} placeholder="How can we help?" className={`${input} resize-none`} />
              </label>
            </div>
            <button
              type="submit"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark"
            >
              Send Message <Send className="size-4" />
            </button>
            {sent && (
              <p role="status" className="mt-3 text-center text-base text-green-700">
                Your email app should open with the message ready to send.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
