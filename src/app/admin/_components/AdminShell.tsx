"use client";

import { Suspense, useSyncExternalStore } from "react";
import Sidebar from "./Sidebar";

// Whether the desktop sidebar is collapsed to icons. Kept in localStorage so it survives page
// changes and reloads; the server and the first render always start expanded.
const KEY = "news-admin-sidebar";
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readCollapsed() {
  try {
    return localStorage.getItem(KEY) === "collapsed";
  } catch {
    return false;
  }
}

function writeCollapsed(collapsed: boolean) {
  try {
    localStorage.setItem(KEY, collapsed ? "collapsed" : "open");
  } catch {
    // private mode: the sidebar still toggles for this session through the listeners below
  }
  listeners.forEach((l) => l());
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const collapsed = useSyncExternalStore(subscribe, readCollapsed, () => false);

  return (
    <div
      className={`min-h-screen bg-slate-50 transition-[grid-template-columns] duration-200 lg:grid ${
        collapsed ? "lg:grid-cols-[76px_1fr]" : "lg:grid-cols-[260px_1fr]"
      }`}
    >
      <Suspense>
        <Sidebar collapsed={collapsed} onToggle={() => writeCollapsed(!collapsed)} />
      </Suspense>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
