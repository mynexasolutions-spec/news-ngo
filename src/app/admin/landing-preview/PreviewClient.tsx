"use client";

import { useEffect, useRef, useState } from "react";
import type { GalleryItem, Partner, Program, SiteSettings } from "@/lib/data";
import { SECTIONS, type LandingContent, type SectionKey } from "@/lib/landing";
import type { SitePhotos } from "@/lib/site-photos";
import {
  AboutView,
  ContactView,
  DonateCTAView,
  FooterView,
  GalleryPreviewView,
  HeroView,
  PartnersView,
  ProgramsGridView,
  RealChangeView,
  RecognitionView,
  pickHomeGallery,
} from "@/components/landing-views";

export type PreviewData = {
  photos: SitePhotos;
  settings: SiteSettings;
  programs: Program[];
  gallery: GalleryItem[];
  partners: Partner[];
  year: number;
};

type Draft = { section: SectionKey; content: LandingContent };

/**
 * Shown inside the editor's preview frame. It receives the texts being typed in the editor
 * (postMessage from the parent page) and renders the same section components as the live site.
 */
export default function PreviewClient({ saved, data }: { saved: LandingContent; data: PreviewData }) {
  const [draft, setDraft] = useState<Draft>({ section: "hero", content: saved });

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      const m = e.data as { type?: string; section?: string; content?: LandingContent } | null;
      if (m?.type !== "landing-draft" || !m.content || !SECTIONS.some((s) => s.key === m.section)) return;
      setDraft({ section: m.section as SectionKey, content: m.content });
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "landing-preview-ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // A different section starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [draft.section]);

  // Tell the editor how tall this section is, so its frame fits the section with no empty space.
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const send = () =>
      window.parent.postMessage(
        { type: "landing-preview-height", height: Math.ceil(el.getBoundingClientRect().height) },
        window.location.origin,
      );
    const ro = new ResizeObserver(send);
    ro.observe(el);
    send();
    return () => ro.disconnect();
  }, []);

  const { section, content: c } = draft;
  const { photos, settings, programs, gallery, partners, year } = data;

  return (
    <>
      {/* The preview shows everything at once: no scroll-in animation, and nothing is clickable. */}
      <style>{`.js-reveal [data-reveal]{opacity:1!important;transform:none!important}section#home{padding-top:0!important}`}</style>
      <div ref={wrap} className="pointer-events-none" aria-hidden>
        {section === "hero" && <HeroView c={c.hero} photo={photos.hero} org={settings.org} />}
        {section === "about" && (
          <AboutView c={c.about} photos={photos} org={settings.org} yearsLabel={settings.impact.yearsLabel} />
        )}
        {section === "programs" && <ProgramsGridView c={c.programs} programs={programs} />}
        {section === "change" && <RealChangeView c={c.change} photos={photos} />}
        {section === "award" && <RecognitionView c={c.award} photo={photos.certificate} />}
        {section === "gallery" && <GalleryPreviewView c={c.gallery} photos={pickHomeGallery(gallery)} />}
        {section === "partners" && <PartnersView c={c.partners} partners={partners} />}
        {section === "contact" && <ContactView c={c.contact} settings={settings} />}
        {section === "donate" && <DonateCTAView c={c.donate} photo={photos.donate_cta} org={settings.org} />}
        {section === "footer" && <FooterView c={c.footer} programs={programs} settings={settings} year={year} />}
      </div>
    </>
  );
}
