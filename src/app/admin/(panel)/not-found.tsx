import Link from "next/link";
import { buttonClass } from "../_components/form";

export default function AdminNotFound() {
  return (
    <div className="rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-slate-200">
      <p className="font-display text-xl font-bold text-navy-900">Not found</p>
      <p className="mt-2 text-slate-600">This record doesn&apos;t exist or was deleted.</p>
      <Link href="/admin" className={`${buttonClass.secondary} mt-6`}>
        Back to dashboard
      </Link>
    </div>
  );
}
