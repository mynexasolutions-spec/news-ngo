"use client";

import { useState } from "react";
import { Check, Copy, Mail, Phone } from "lucide-react";
import { telHref } from "@/lib/data";
import WhatsAppIcon from "@/components/WhatsAppIcon";

/**
 * Email and phone for CSR partners, NGO partners and volunteers. The email is written out in full: clicking it
 * opens the visitor's email app with the subject filled in, and the copy icon helps where no email app is set up.
 */
export default function PartnerContact({
  email,
  phones = [],
  whatsappNumber,
  orgShort,
  purpose = "partner",
}: {
  email: string;
  /** Phone numbers to list next to WhatsApp; leave out to show none. */
  phones?: string[];
  whatsappNumber: string;
  orgShort: string;
  /** Sets the email subject and the WhatsApp message. */
  purpose?: "partner" | "ngo" | "volunteer";
}) {
  const [copied, setCopied] = useState(false);
  const { subject, waText } = {
    partner: {
      subject: `CSR / Partnership with ${orgShort}`,
      waText: `Hello ${orgShort}, we would like to discuss a partnership.`,
    },
    ngo: {
      subject: `NGO partnership with ${orgShort}`,
      waText: `Hello ${orgShort}, our NGO would like to partner with you.`,
    },
    volunteer: {
      subject: `Volunteering with ${orgShort}`,
      waText: `Hello ${orgShort}, I would like to volunteer with you.`,
    },
  }[purpose];

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy our email address:", email);
    }
  }

  const pill = "inline-flex items-center gap-2 rounded-full px-4 py-2 text-base font-semibold transition";

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <a
          href={`mailto:${email}?subject=${encodeURIComponent(subject)}`}
          className={`${pill} min-w-0 bg-brand-orange-soft text-navy-900 hover:bg-brand-orange hover:text-white`}
        >
          <Mail className="size-5 shrink-0" />
          <span className="break-all">{email}</span>
        </a>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Email address copied" : "Copy email address"}
          title={copied ? "Copied" : "Copy email"}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 text-navy-900 transition hover:bg-slate-200"
        >
          {copied ? <Check className="size-4 text-green-600" /> : <Copy className="size-4" />}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {phones.map((p) => (
          <a key={p} href={telHref(p)} className={`${pill} bg-slate-100 text-navy-900 hover:bg-navy-900 hover:text-white`}>
            <Phone className="size-5 shrink-0" /> {p}
          </a>
        ))}
        <a
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${pill} bg-[#25D366] text-white hover:bg-[#1ebe5b]`}
        >
          <WhatsAppIcon className="size-5 shrink-0" /> WhatsApp
        </a>
      </div>
    </div>
  );
}
