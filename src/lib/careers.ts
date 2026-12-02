// Careers: openings on /careers and the applications sent from there.
// Shared by the public page, its server action and the admin.

export const CAREER_KINDS = ["Job", "Volunteer"] as const;
export type CareerKind = (typeof CAREER_KINDS)[number];

export type Career = {
  id: number;
  kind: CareerKind;
  title: string;
  location: string;
  /** e.g. "Full-time", "Weekends" */
  commitment: string;
  description: string;
  published: boolean;
};

/** Value of the "Applying for" option when no specific opening is picked. */
export const GENERAL_APPLICATION = "general";

export const APPLICATION_STATUSES = ["New", "Shortlisted", "Selected", "Rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export type CareerApplication = {
  id: number;
  career_id: number | null;
  career_title: string;
  kind: CareerKind | "General";
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  resume_file_path: string | null;
  resume_name: string | null;
  status: ApplicationStatus;
  notes: string | null;
  created_at: string;
};

export const MAX_RESUME_BYTES = 1024 * 1024;
export const RESUME_ACCEPT = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const RESUME_EXTENSIONS = ["pdf", "doc", "docx", "jpg", "jpeg", "png"];

/** Checks a resume upload: PDF, Word or image, at most 1 MB. */
export function checkResume(file: FormDataEntryValue | null): { file: File | null; error?: string } {
  if (!(file instanceof File) || file.size === 0) return { file: null };
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!RESUME_EXTENSIONS.includes(ext)) return { file: null, error: "Resume must be a PDF, Word (DOC/DOCX), JPG or PNG file." };
  if (file.size > MAX_RESUME_BYTES) return { file: null, error: "Resume must be 1 MB or smaller." };
  return { file };
}

export type ApplicationFormState = {
  ok?: boolean;
  error?: string;
  values?: { name: string; phone: string; email: string; career: string; message: string };
};
