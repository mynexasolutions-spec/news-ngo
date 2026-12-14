"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Briefcase,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  FileText,
  HandCoins,
  Handshake,
  Images,
  Inbox,
  LayoutDashboard,
  LayoutPanelTop,
  LayoutTemplate,
  LogOut,
  Menu,
  Newspaper,
  Settings,
  Shapes,
  ShieldCheck,
  X,
} from "lucide-react";
import { logout } from "../actions";

const nav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/donations", label: "Donations", icon: HandCoins },
  { href: "/admin/landing", label: "Landing Page", icon: LayoutPanelTop },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox },
  { href: "/admin/careers", label: "Careers", icon: Briefcase },
  { href: "/admin/applications", label: "Applications", icon: FileText },
  { href: "/admin/gallery", label: "Gallery", icon: Images },
  { href: "/admin/programs", label: "Programs", icon: Shapes },
  { href: "/admin/blogs", label: "Blogs", icon: Newspaper },
  { href: "/admin/site-photos", label: "Site Photos", icon: LayoutTemplate },
  { href: "/admin/partners", label: "Partners", icon: Handshake },
  { href: "/admin/compliance", label: "Compliance", icon: ShieldCheck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

/**
 * `collapsed` only applies on desktop (lg and up). On phones the sidebar is the slide-down menu
 * and always shows its labels.
 */
export default function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  // The mobile menu is tied to the page it was opened on, so navigating closes it.
  const open = openOn === pathname;

  const isActive = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));

  // Hidden on desktop when collapsed; always shown on phones.
  const label = collapsed ? "lg:hidden" : "";
  const row = `flex items-center gap-3 rounded-xl px-3 py-2.5 ${collapsed ? "lg:justify-center lg:px-0" : ""}`;

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between bg-navy-950 px-4 text-white lg:hidden">
        <Link href="/admin" className="font-display text-lg font-bold">
          NEWS Admin
        </Link>
        <button
          type="button"
          onClick={() => setOpenOn(open ? null : pathname)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="grid size-10 place-items-center rounded-xl bg-white/10"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <aside
        className={`${open ? "block" : "hidden"} fixed inset-x-0 top-16 bottom-0 z-20 overflow-y-auto bg-navy-950 text-white [scrollbar-color:rgba(255,255,255,0.25)_transparent] [scrollbar-width:thin] print:hidden lg:sticky lg:top-0 lg:block lg:h-screen`}
      >
        <div className={`flex h-full flex-col py-6 ${collapsed ? "px-4 lg:px-3" : "px-4"}`}>
          <div className={`hidden items-center lg:flex ${collapsed ? "justify-center" : "justify-between px-3"}`}>
            {!collapsed && (
              <Link href="/admin" className="min-w-0">
                <span className="block font-display text-xl font-bold">NEWS NGO</span>
                <span className="text-sm text-white/60">Admin dashboard</span>
              </Link>
            )}
            <button
              type="button"
              onClick={onToggle}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="grid size-10 shrink-0 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
            >
              {collapsed ? <ChevronsRight className="size-5" /> : <ChevronsLeft className="size-5" />}
            </button>
          </div>

          <nav className="flex-1 lg:mt-6" aria-label="Admin">
            <ul className="space-y-1">
              {nav.map(({ href, label: text, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    title={collapsed ? text : undefined}
                    aria-label={text}
                    aria-current={isActive(href) ? "page" : undefined}
                    className={`${row} font-semibold transition ${
                      isActive(href) ? "bg-brand-orange text-white" : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="size-5 shrink-0" />
                    <span className={label}>{text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-6 space-y-1 border-t border-white/10 pt-4">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title={collapsed ? "View website" : undefined}
              aria-label="View website"
              className={`${row} text-white/80 hover:bg-white/10 hover:text-white`}
            >
              <ExternalLink className="size-5 shrink-0" />
              <span className={label}>View website</span>
            </a>
            <form action={logout}>
              <button
                type="submit"
                title={collapsed ? "Log out" : undefined}
                aria-label="Log out"
                className={`${row} w-full text-white/80 hover:bg-white/10 hover:text-white`}
              >
                <LogOut className="size-5 shrink-0" />
                <span className={label}>Log out</span>
              </button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
