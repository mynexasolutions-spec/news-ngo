import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/ui";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin Login | NEWS NGO",
  robots: { index: false, follow: false },
};

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="grid min-h-screen place-items-center bg-navy-950 px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl bg-white p-7 shadow-2xl sm:p-8">
          <div className="flex justify-center">
            <Logo className="max-h-14" />
          </div>
          <h1 className="mt-6 text-center font-display text-2xl font-bold text-navy-900">Admin login</h1>
          <p className="mt-1 text-center text-sm text-slate-500">NEWS NGO dashboard</p>
          <Suspense>
            <LoginForm searchParams={searchParams} />
          </Suspense>
        </div>
        <p className="mt-6 text-center text-sm text-white/70">
          <Link href="/" className="hover:text-white">← Back to website</Link>
        </p>
      </div>
    </main>
  );
}
