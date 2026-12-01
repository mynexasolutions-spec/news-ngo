// Donation types and helpers shared by the admin pages, server actions and the receipt.

export const DONATION_MODES = ["Cash", "UPI", "Bank Transfer", "Cheque", "CSR"] as const;
export type DonationMode = (typeof DONATION_MODES)[number];

/** Section 80G(5D): cash donations above this are not deductible. */
export const CASH_80G_LIMIT = 2000;

// Kept under 4.5 MB: common hosts (e.g. Vercel) reject larger request bodies before our code runs.
export const MAX_PROOF_BYTES = 4 * 1024 * 1024;
export const PROOF_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

export type Donation = {
  id: number;
  receipt_no: string;
  donor_name: string;
  phone: string | null;
  email: string | null;
  pan: string | null;
  address: string | null;
  amount: number;
  donated_on: string; // YYYY-MM-DD
  mode: DonationMode;
  reference_no: string | null;
  program: string;
  notes: string | null;
  proof_file_id: string | null;
  proof_file_path: string | null;
  created_at: string;
  updated_at: string;
};

export type ProgramOption = { value: string; label: string };

/** Today's date in India as YYYY-MM-DD. */
export function todayIST(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

/** Financial year (April to March) that contains `date` (YYYY-MM-DD). */
export function financialYear(date: string) {
  const [y, m] = date.split("-").map(Number);
  const start = m < 4 ? y - 1 : y;
  return {
    label: `${start}-${String((start + 1) % 100).padStart(2, "0")}`,
    from: `${start}-04-01`,
    to: `${start + 1}-03-31`,
  };
}

export function monthRange(date: string) {
  const [y, m] = date.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const mm = String(m).padStart(2, "0");
  return { from: `${y}-${mm}-01`, to: `${y}-${mm}-${last}` };
}

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
export const formatINR = (n: number) => inr.format(n).replace(/\.00$/, "");

export function formatDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

const ONES = [
  "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function below1000(n: number): string {
  const h = Math.floor(n / 100);
  const r = n % 100;
  const rest = r < 20 ? ONES[r] : `${TENS[Math.floor(r / 10)]}${r % 10 ? ` ${ONES[r % 10]}` : ""}`;
  return [h ? `${ONES[h]} Hundred` : "", rest].filter(Boolean).join(" ");
}

function integerWords(n: number): string {
  if (n === 0) return "Zero";
  const parts: string[] = [];
  const crore = Math.floor(n / 1e7);
  const lakh = Math.floor((n % 1e7) / 1e5);
  const thousand = Math.floor((n % 1e5) / 1e3);
  const rest = n % 1e3;
  if (crore) parts.push(`${integerWords(crore)} Crore`);
  if (lakh) parts.push(`${below1000(lakh)} Lakh`);
  if (thousand) parts.push(`${below1000(thousand)} Thousand`);
  if (rest) parts.push(below1000(rest));
  return parts.join(" ");
}

/** 12500.5 → "Rupees Twelve Thousand Five Hundred and Fifty Paise Only" (Indian numbering). */
export function amountInWords(amount: number): string {
  const rupees = Math.floor(amount);
  const paise = Math.round((amount - rupees) * 100);
  return `Rupees ${integerWords(rupees)}${paise ? ` and ${below1000(paise)} Paise` : ""} Only`;
}

// ───────────────────────── Form validation ─────────────────────────

export type DonationInput = {
  donor_name: string;
  phone: string | null;
  email: string | null;
  pan: string | null;
  address: string | null;
  amount: number;
  donated_on: string;
  mode: DonationMode;
  reference_no: string | null;
  program: string;
  notes: string | null;
};

export type DonationFormValues = Record<keyof DonationInput, string>;
export type FieldErrors = Partial<Record<keyof DonationInput | "proof", string>>;

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const orNull = (s: string) => (s === "" ? null : s);

export function readDonationForm(f: FormData): DonationFormValues {
  return {
    donor_name: text(f, "donor_name"),
    phone: text(f, "phone"),
    email: text(f, "email"),
    pan: text(f, "pan").toUpperCase(),
    address: text(f, "address"),
    amount: text(f, "amount").replace(/,/g, ""),
    donated_on: text(f, "donated_on"),
    mode: text(f, "mode"),
    reference_no: text(f, "reference_no"),
    program: text(f, "program") || "general",
    notes: text(f, "notes"),
  };
}

export function validateDonation(
  v: DonationFormValues,
  programs: string[],
): { ok: true; data: DonationInput } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};

  if (!v.donor_name) errors.donor_name = "Donor name is required.";
  else if (v.donor_name.length > 120) errors.donor_name = "Keep the name under 120 characters.";

  const amount = Number(v.amount);
  if (!v.amount) errors.amount = "Amount is required.";
  else if (!Number.isFinite(amount) || amount <= 0) errors.amount = "Enter an amount above 0.";
  else if (amount > 1e10) errors.amount = "That amount looks too large.";
  else if (!/^\d+(\.\d{1,2})?$/.test(v.amount)) errors.amount = "Use at most 2 decimal places.";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.donated_on) || Number.isNaN(Date.parse(v.donated_on)))
    errors.donated_on = "Pick a valid date.";
  else if (v.donated_on > todayIST()) errors.donated_on = "Date cannot be in the future.";

  if (!DONATION_MODES.includes(v.mode as DonationMode)) errors.mode = "Choose a payment mode.";
  if (!programs.includes(v.program)) errors.program = "Choose a programme.";

  if (v.phone && !/^\+?[\d\s-]{7,20}$/.test(v.phone)) errors.phone = "Enter a valid phone number.";
  if (v.email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) || v.email.length > 200))
    errors.email = "Enter a valid email.";
  if (v.pan && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v.pan)) errors.pan = "PAN looks like ABCDE1234F.";
  if (v.reference_no.length > 60) errors.reference_no = "Keep it under 60 characters.";
  if (v.address.length > 300) errors.address = "Keep the address under 300 characters.";
  if (v.notes.length > 1000) errors.notes = "Keep notes under 1000 characters.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      donor_name: v.donor_name,
      phone: orNull(v.phone),
      email: orNull(v.email.toLowerCase()),
      pan: orNull(v.pan),
      address: orNull(v.address),
      amount,
      donated_on: v.donated_on,
      mode: v.mode as DonationMode,
      reference_no: orNull(v.reference_no),
      program: v.program,
      notes: orNull(v.notes),
    },
  };
}

export function validateProof(file: FormDataEntryValue | null): { file: File | null; error?: string } {
  if (!(file instanceof File) || file.size === 0) return { file: null };
  if (!PROOF_TYPES.includes(file.type)) return { file: null, error: "Proof must be a JPG, PNG, WEBP or PDF file." };
  if (file.size > MAX_PROOF_BYTES) return { file: null, error: "Proof must be under 4 MB." };
  return { file };
}
