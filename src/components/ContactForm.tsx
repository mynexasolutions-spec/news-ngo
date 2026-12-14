"use client";

import { useActionState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { submitEnquiry } from "@/lib/actions/enquiry";
import { ENQUIRY_TOPICS, type EnquiryFormState } from "@/lib/enquiries";
import WhatsAppIcon from "@/components/WhatsAppIcon";

const input =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/15";

/** Contact form: saves the message to the admin inbox (/admin/enquiries). */
export default function ContactForm({ whatsappNumber, orgShort }: { whatsappNumber: string; orgShort: string }) {
  const [state, action, pending] = useActionState<EnquiryFormState, FormData>(submitEnquiry, {});
  const v = state.values;

  return (
    <form
      action={action}
      className="rounded-3xl bg-white p-6 shadow-[0_20px_60px_-25px_rgba(10,31,77,0.45)] ring-1 ring-slate-100 sm:p-8"
      data-reveal
      style={{ ["--reveal-delay" as string]: "120ms" }}
    >
      <h3 className="font-display text-2xl font-bold text-navy-900">Send us a message</h3>
      <p className="mt-1 text-base text-ink">We usually reply within 1–2 working days.</p>

      {state.ok ? (
        <div role="status" className="mt-6 rounded-2xl bg-green-50 p-6 text-center ring-1 ring-green-200">
          <CheckCircle2 className="mx-auto size-10 text-green-600" />
          <p className="mt-3 font-display text-xl font-bold text-navy-900">Thank you! Your message has been sent.</p>
          <p className="mt-2 text-base text-ink">Our team will get back to you soon.</p>
          <a
            href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello ${orgShort}, I just sent a message on your website.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-base font-bold text-white transition hover:bg-[#1ebe5b]"
          >
            <WhatsAppIcon className="size-5 shrink-0" />
            Need a quicker reply? WhatsApp us
          </a>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-ink">Full name *</span>
              <input name="name" required maxLength={120} autoComplete="name" placeholder="Your name" defaultValue={v?.name} className={input} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-ink">Phone *</span>
              <input name="phone" type="tel" required autoComplete="tel" placeholder="+91" defaultValue={v?.phone} className={input} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-bold text-ink">Email</span>
              <input name="email" type="email" autoComplete="email" placeholder="you@example.com" defaultValue={v?.email} className={input} />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-bold text-ink">How would you like to support us?</span>
              <select name="topic" className={input} defaultValue={v?.topic ?? ENQUIRY_TOPICS[0]}>
                {ENQUIRY_TOPICS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-bold text-ink">Message *</span>
              <textarea
                name="message"
                required
                rows={5}
                maxLength={3000}
                placeholder="How can we help?"
                defaultValue={v?.message}
                className={`${input} resize-none`}
              />
            </label>
            {/* Left empty by people; catches bots that fill every field. */}
            <label className="hidden" aria-hidden>
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          {state.error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-base font-semibold text-red-700">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark disabled:opacity-60"
          >
            {pending ? "Sending…" : "Send Message"} <Send className="size-4" />
          </button>
        </>
      )}
    </form>
  );
}
