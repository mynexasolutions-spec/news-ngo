"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { CheckCircle2, RotateCcw, Save, Undo2 } from "lucide-react";
import { DEFAULT_LANDING, SECTIONS, type LandingContent, type SectionKey } from "@/lib/landing";
import { buttonClass } from "../../_components/form";
import FieldEditor from "./FieldEditor";
import { saveLandingSection } from "./actions";

/** The preview is a normal computer-width page, shrunk to fit the box. */
const FRAME_WIDTH = 1280;
/** The frame is as tall as the section, up to this height (taller sections scroll inside it). */
const PREVIEW_MAX_HEIGHT = 640;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export default function LandingEditor({ saved }: { saved: LandingContent }) {
  const [draft, setDraft] = useState<LandingContent>(saved);
  const [active, setActive] = useState<SectionKey>("hero");
  const [result, setResult] = useState<{ section: SectionKey; error?: string; ok?: boolean } | null>(null);
  const [pending, start] = useTransition();

  const def = SECTIONS.find((s) => s.key === active)!;
  const isDirty = (k: SectionKey) => !same(draft[k], saved[k]);
  const anyDirty = SECTIONS.some((s) => isDirty(s.key));

  // ── live preview: send what is being typed to the frame ──
  const frame = useRef<HTMLIFrameElement>(null);
  const [frameTick, setFrameTick] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return;
      const m = e.data as { type?: string; height?: number } | null;
      if (m?.type === "landing-preview-ready") setFrameTick((t) => t + 1);
      if (m?.type === "landing-preview-height" && typeof m.height === "number") setContentHeight(m.height);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  useEffect(() => {
    if (frameTick === 0) return;
    frame.current?.contentWindow?.postMessage(
      { type: "landing-draft", section: active, content: draft },
      window.location.origin,
    );
  }, [draft, active, frameTick]);

  // ── scale the frame to the width of its box ──
  const box = useRef<HTMLDivElement>(null);
  const [boxWidth, setBoxWidth] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxWidth(el.clientWidth));
    ro.observe(el);
    setBoxWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const scale = boxWidth ? Math.min(1, boxWidth / FRAME_WIDTH) : 1;
  const boxHeight = contentHeight
    ? Math.min(PREVIEW_MAX_HEIGHT, Math.max(60, Math.ceil(contentHeight * scale)))
    : PREVIEW_MAX_HEIGHT;

  // ── warn before leaving with unsaved text ──
  useEffect(() => {
    if (!anyDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [anyDirty]);

  const setField = (key: string, value: unknown) => {
    setResult(null);
    setDraft((d) => ({ ...d, [active]: { ...d[active], [key]: value } }) as LandingContent);
  };
  const setSection = (value: unknown) => {
    setResult(null);
    setDraft((d) => ({ ...d, [active]: value }) as LandingContent);
  };

  function save() {
    const section = active;
    start(async () => {
      const res = await saveLandingSection(section, draft[section]);
      if (res.ok) {
        setDraft((d) => ({ ...d, [section]: res.data }) as LandingContent);
        setResult({ section, ok: true });
      } else {
        setResult({ section, error: res.error });
      }
    });
  }

  const section = draft[active] as unknown as Record<string, unknown>;
  const dirty = isDirty(active);
  const atDefault = same(draft[active], DEFAULT_LANDING[active]);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_540px]">
      <div className="min-w-0 space-y-5">
        <nav className="flex flex-wrap gap-2" aria-label="Landing page sections">
          {SECTIONS.map((s) => {
            const on = s.key === active;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setActive(s.key)}
                aria-current={on ? "true" : undefined}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                  on ? "bg-navy-900 text-white" : "bg-white text-navy-900 ring-1 ring-slate-200 hover:ring-navy-900"
                }`}
              >
                {s.title}
                {isDirty(s.key) && (
                  <span className="size-2 rounded-full bg-brand-orange" title="Unsaved changes" aria-label="Unsaved changes" />
                )}
              </button>
            );
          })}
        </nav>

        <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-navy-900">{def.title}</h2>
              <p className="text-sm text-slate-500">{def.where}</p>
            </div>
            <div className="flex gap-1 text-sm">
              <button
                type="button"
                onClick={() => setSection(saved[active])}
                disabled={!dirty}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <Undo2 className="size-4" /> Undo changes
              </button>
              <button
                type="button"
                onClick={() => setSection(structuredClone(DEFAULT_LANDING[active]))}
                disabled={atDefault}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent"
                title="Fill in the original wording of this section (not saved until you press Save)"
              >
                <RotateCcw className="size-4" /> Original text
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {def.fields.map((f) => (
              <FieldEditor key={`${active}-${f.key}`} field={f} value={section[f.key]} onChange={(v) => setField(f.key, v)} />
            ))}
          </div>

          {result?.section === active && result.error && (
            <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
              {result.error}
            </p>
          )}
          {result?.section === active && result.ok && !dirty && (
            <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">
              <CheckCircle2 className="size-4" /> Saved. The website is updated.
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={save} disabled={pending || !dirty} className={buttonClass.primary}>
              <Save className="size-4" /> {pending ? "Saving…" : "Save this section"}
            </button>
            {dirty && <span className="text-sm text-slate-500">Not saved yet: the website still shows the old text.</span>}
          </div>
        </section>
      </div>

      {/* Live preview */}
      <aside className="min-w-0 xl:sticky xl:top-6 xl:self-start" aria-label="Live preview">
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <h2 className="font-display text-base font-bold text-navy-900">Live preview</h2>
          <p className="text-xs text-slate-500">Updates as you type</p>
        </div>
        <div ref={box} className="relative overflow-hidden border border-slate-300 bg-white" style={{ height: boxHeight }}>
          <iframe
            ref={frame}
            src="/admin/landing-preview"
            title="Landing page preview"
            className="absolute top-0 left-0 border-0"
            style={{
              width: FRAME_WIDTH,
              height: boxHeight / scale,
              transform: `scale(${scale})`,
              transformOrigin: "top left",
            }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Shows this section only, with the real photos and details.{" "}
          <a href="/" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-blue hover:underline">
            Open the real home page ↗
          </a>
        </p>
      </aside>
    </div>
  );
}
