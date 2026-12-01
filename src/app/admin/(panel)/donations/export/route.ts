import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/server/auth";
import { allDonations, getProgramOptions, parseFilters, programLabeler } from "@/lib/server/donations";
import { todayIST } from "@/lib/donations";

// Cells starting with these are treated as formulas by Excel, so they get a leading apostrophe.
const FORMULA_START = /^[=+\-@\t\r]/;

function cell(value: string | number | null | undefined) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number") return String(value);
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** CSV of the donations matching the current filters, with the details Form 10BD asks for. */
export async function GET(req: NextRequest) {
  if (!(await getAdmin())) return new NextResponse("Unauthorized", { status: 401 });

  const filters = parseFilters(Object.fromEntries(req.nextUrl.searchParams));
  const [rows, options] = await Promise.all([allDonations(filters), getProgramOptions()]);
  const programLabel = programLabeler(options);

  const header = [
    "Receipt No",
    "Date",
    "Donor Name",
    "PAN",
    "Address",
    "Phone",
    "Email",
    "Amount (INR)",
    "Mode",
    "Reference No",
    "Programme",
    "Notes",
  ];
  const lines = rows.map((d) =>
    [
      d.receipt_no,
      d.donated_on,
      d.donor_name,
      d.pan,
      d.address,
      d.phone,
      d.email,
      d.amount,
      d.mode,
      d.reference_no,
      programLabel(d.program),
      d.notes,
    ]
      .map(cell)
      .join(","),
  );

  // BOM so Excel opens the file as UTF-8 (₹ and Hindi names stay readable).
  const csv = "﻿" + [header.join(","), ...lines].join("\r\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="news-donations-${todayIST()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
