"use client";

import { startTransition, useActionState, useRef, useState, type FormEvent } from "react";
import { Briefcase, CheckCircle2, Clock, HeartHandshake, MapPin, Paperclip, Send } from "lucide-react";
import { submitApplication } from "@/lib/actions/career";
import {
  GENERAL_APPLICATION,
  MAX_RESUME_BYTES,
  RESUME_ACCEPT,
  checkResume,
  type ApplicationFormState,
  type Career,
  type CareerKind,
} from "@/lib/careers";
import WhatsAppIcon from "@/components/WhatsAppIcon";

const input =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/15";

const SECTIONS: { kind: CareerKind; title: string; intro: string; empty: string; Icon: typeof Briefcase }[] = [
  {
    kind: "Job",
    title: "Job Opportunities",
    intro: "Paid roles in our training centres and offices.",
    empty: "There are no open jobs right now. You can still send a general application below.",
    Icon: Briefcase,
  },
  {
    kind: "Volunteer",
    title: "Volunteer Opportunities",
    intro: "Give your time and skills to the communities we work with.",
    empty: "No volunteer roles are listed right now, but we always welcome volunteers. Apply below.",
    Icon: HeartHandshake,
  },
];

export default function CareersBoard({
  careers,
  whatsappNumber,
  orgShort,
}: {
  careers: Career[];
  whatsappNumber: string;
  orgShort: string;
}) {
  const [state, action, pending] = useActionState<ApplicationFormState, FormData>(submitApplication, {});
  const [career, setCareer] = useState(String(careers[0]?.id ?? GENERAL_APPLICATION));
  const [fileError, setFileError] = useState<string>();
  const formRef = useRef<HTMLDivElement>(null);

  const picked = careers.find((c) => String(c.id) === career);
  const resumeRequired = picked?.kind === "Job";

  function apply(c: Career) {
    setCareer(String(c.id));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Submitted by hand so a failed attempt keeps what was typed (and the chosen file).
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (fileError) return;
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <>
      {SECTIONS.map(({ kind, title, intro, empty, Icon }) => {
        const list = careers.filter((c) => c.kind === kind);
        return (
          <section key={kind} id={kind === "Job" ? "jobs" : "volunteer"} className="scroll-mt-24 py-10 sm:py-12">
            <div className="container-x">
              <div className="flex items-center gap-3" data-reveal>
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-orange-soft text-brand-orange">
                  <Icon className="size-6" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold text-navy-900 sm:text-3xl">{title}</h2>
                  <p className="text-base text-ink">{intro}</p>
                </div>
              </div>

              {list.length === 0 ? (
                <p className="mt-6 rounded-2xl bg-slate-50 px-6 py-8 text-center text-base text-ink ring-1 ring-slate-100">
                  {empty}
                </p>
              ) : (
                <ul className="mt-6 grid gap-5 md:grid-cols-2">
                  {list.map((c) => (
                    <li
                      key={c.id}
                      className="flex flex-col rounded-2xl bg-white p-6 shadow-[0_10px_30px_-18px_rgba(10,31,77,0.4)] ring-1 ring-slate-100"
                      data-reveal
                    >
                      <h3 className="font-display text-xl font-bold text-navy-900">{c.title}</h3>
                      {(c.location || c.commitment) && (
                        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-brand-orange">
                          {c.location && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="size-4" /> {c.location}
                            </span>
                          )}
                          {c.commitment && (
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="size-4" /> {c.commitment}
                            </span>
                          )}
                        </p>
                      )}
                      {c.description && (
                        <p className="mt-3 flex-1 text-base leading-relaxed whitespace-pre-line text-ink">{c.description}</p>
                      )}
                      <button
                        type="button"
                        onClick={() => apply(c)}
                        className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-base font-bold text-white transition hover:bg-brand-orange-dark"
                      >
                        Apply now <Send className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        );
      })}

      <section className="py-10 pb-20 sm:pb-28">
        <div ref={formRef} id="apply" className="container-x max-w-3xl scroll-mt-24">
          <form
            onSubmit={onSubmit}
            className="rounded-3xl bg-white p-6 shadow-[0_20px_60px_-25px_rgba(10,31,77,0.45)] ring-1 ring-slate-100 sm:p-8"
          >
            <h2 className="font-display text-2xl font-bold text-navy-900">Apply now</h2>
            <p className="mt-1 text-base text-ink">Fill in your details and attach your resume. We will contact you if there is a match.</p>

            {state.ok ? (
              <div role="status" className="mt-6 rounded-2xl bg-green-50 p-6 text-center ring-1 ring-green-200">
                <CheckCircle2 className="mx-auto size-10 text-green-600" />
                <p className="mt-3 font-display text-xl font-bold text-navy-900">Thank you! Your application has been sent.</p>
                <p className="mt-2 text-base text-ink">Our team will review it and get back to you.</p>
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(`Hello ${orgShort}, I just sent an application on your website.`)}`}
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
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-bold text-ink">Applying for *</span>
                    <select name="career" value={career} onChange={(e) => setCareer(e.target.value)} className={input}>
                      {SECTIONS.map(({ kind, title }) => {
                        const list = careers.filter((c) => c.kind === kind);
                        return list.length ? (
                          <optgroup key={kind} label={title}>
                            {list.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                                {c.location ? ` (${c.location})` : ""}
                              </option>
                            ))}
                          </optgroup>
                        ) : null;
                      })}
                      <option value={GENERAL_APPLICATION}>General application / Volunteer</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-bold text-ink">Full name *</span>
                    <input name="name" required maxLength={120} autoComplete="name" placeholder="Your name" className={input} />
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
                    <span className="mb-1.5 block text-sm font-bold text-ink">
                      Resume / CV {resumeRequired ? "*" : "(optional)"}
                    </span>
                    <span className="flex items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
                      <Paperclip className="size-5 shrink-0 text-slate-400" />
                      <input
                        name="resume"
                        type="file"
                        accept={RESUME_ACCEPT}
                        required={resumeRequired}
                        onChange={(e) => setFileError(checkResume(e.target.files?.[0] ?? null).error)}
                        className="w-full text-sm text-ink file:mr-3 file:rounded-full file:border-0 file:bg-navy-900 file:px-4 file:py-2 file:text-sm file:font-bold file:text-white"
                      />
                    </span>
                    <span className={`mt-1 block text-sm ${fileError ? "font-semibold text-red-600" : "text-slate-500"}`}>
                      {fileError ?? `PDF, DOC, DOCX, JPG or PNG, up to ${MAX_RESUME_BYTES / 1024 / 1024} MB.`}
                    </span>
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block text-sm font-bold text-ink">About you</span>
                    <textarea
                      name="message"
                      rows={4}
                      maxLength={3000}
                      placeholder="Your experience, skills, and when you are available"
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
                  disabled={pending || !!fileError}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-3.5 font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:bg-brand-orange-dark disabled:opacity-60"
                >
                  {pending ? "Sending…" : "Send Application"} <Send className="size-4" />
                </button>
              </>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
