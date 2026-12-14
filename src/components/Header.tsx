"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Heart, Menu, X } from "lucide-react";
import { Logo } from "./ui";
import { navLinks, programHref, type ProgramLink } from "@/lib/data";

export default function Header({ programs }: { programs: ProgramLink[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [progOpen, setProgOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  // The header persists across pages (it lives in the root layout): close menus when the page
  // changes, and drop focus from the clicked link so the Programs dropdown doesn't stay open.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
    setProgOpen(false);
  }
  useEffect(() => {
    const el = document.activeElement;
    if (el instanceof HTMLElement && el.closest("header")) el.blur();
  }, [pathname]);

  const close = () => {
    setOpen(false);
    setProgOpen(false);
  };

  const desktopLink = (active: boolean) =>
    `relative flex items-center gap-1 rounded-lg px-2.5 py-2 text-[15px] font-semibold whitespace-nowrap xl:px-4 xl:text-base transition hover:text-brand-orange ${
      active
        ? "text-brand-orange after:absolute after:inset-x-2.5 xl:after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-orange"
        : "text-ink"
    }`;

  return (
    <header
      className={`vt-site-header fixed inset-x-0 top-0 z-50 bg-white transition-shadow ${
        scrolled ? "shadow-[0_6px_30px_-12px_rgba(10,31,77,0.35)]" : ""
      }`}
    >
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Link href="/" aria-label="NEWS NGO home" onClick={close} className="shrink-0">
          <Logo className="max-h-11 sm:max-h-12" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) =>
            l.label === "Programs" ? (
              <div key={l.href} className="group relative">
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={desktopLink(isActive(l.href))}
                >
                  Programs <ChevronDown className="size-4 transition group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute top-full left-1/2 w-[22rem] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <ul className="rounded-2xl border border-slate-100 bg-white p-2 shadow-xl">
                    {programs.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={programHref(p)}
                          className={`flex items-center gap-3 rounded-xl p-2 pr-4 text-base font-medium hover:bg-brand-orange-soft hover:text-brand-orange ${
                            pathname === programHref(p) ? "bg-brand-orange-soft text-brand-orange" : "text-ink"
                          }`}
                        >
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                            <Image src={p.cover} alt="" fill sizes="48px" className="object-cover" />
                          </span>
                          {p.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={desktopLink(isActive(l.href))}
              >
                {l.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/support-us"
            className="hidden items-center gap-2 rounded-full bg-brand-orange px-5 py-2.5 text-base font-bold text-white shadow-lg shadow-brand-orange/30 transition hover:-translate-y-0.5 hover:bg-brand-orange-dark sm:inline-flex"
          >
            <Heart className="size-4 fill-white" /> Donate Now
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-11 place-items-center rounded-xl bg-navy-900 text-white lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`fixed inset-x-0 top-[72px] bottom-0 overflow-y-auto bg-white transition lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <nav aria-label="Mobile" className="container-x flex flex-col gap-1 py-6">
          {navLinks.map((l) =>
            l.label === "Programs" ? (
              <div key={l.href}>
                <button
                  type="button"
                  onClick={() => setProgOpen((v) => !v)}
                  aria-expanded={progOpen}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-lg font-semibold hover:bg-slate-50 ${
                    isActive(l.href) ? "text-brand-orange" : "text-ink"
                  }`}
                >
                  Programs
                  <ChevronDown className={`size-5 transition ${progOpen ? "rotate-180" : ""}`} />
                </button>
                {progOpen && (
                  <ul className="mb-2 ml-4 border-l-2 border-brand-orange/30 pl-3">
                    <li>
                      <Link
                        href="/programs"
                        onClick={close}
                        className="block rounded-lg px-3 py-2.5 text-base font-semibold text-ink hover:text-brand-orange"
                      >
                        All Programmes
                      </Link>
                    </li>
                    {programs.map((p) => (
                      <li key={p.slug}>
                        <Link
                          href={programHref(p)}
                          onClick={close}
                          className={`flex items-center gap-3 rounded-lg px-2 py-2 text-base hover:text-brand-orange ${
                            pathname === programHref(p) ? "text-brand-orange" : "text-ink"
                          }`}
                        >
                          <span className="relative size-11 shrink-0 overflow-hidden rounded-lg">
                            <Image src={p.cover} alt="" fill sizes="44px" className="object-cover" />
                          </span>
                          {p.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                onClick={close}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={`rounded-xl px-4 py-3.5 text-lg font-semibold hover:bg-slate-50 ${
                  isActive(l.href) ? "bg-brand-orange-soft text-brand-orange" : "text-ink"
                }`}
              >
                {l.label}
              </Link>
            ),
          )}
          <Link
            href="/support-us"
            onClick={close}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-brand-orange px-6 py-4 text-base font-bold text-white"
          >
            <Heart className="size-5 fill-white" /> Donate Now
          </Link>
        </nav>
      </div>
    </header>
  );
}
