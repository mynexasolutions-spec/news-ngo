import type { Metadata } from "next";
import { Suspense } from "react";
import AdminShell from "../_components/AdminShell";

export const metadata: Metadata = {
  title: "Admin | NEWS NGO",
  robots: { index: false, follow: false },
};

function Loading() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Loading">
      <div className="h-8 w-48 rounded-lg bg-slate-200" />
      <div className="h-32 rounded-2xl bg-slate-200" />
      <div className="h-64 rounded-2xl bg-slate-200" />
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminShell>
      {/* Pages read the session cookie, so they stream in behind this boundary. */}
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </AdminShell>
  );
}
