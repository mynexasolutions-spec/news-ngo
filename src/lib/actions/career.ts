"use server";

import { headers } from "next/headers";
import { db } from "@/lib/server/db";
import { deleteFile, uploadFile, type Uploaded } from "@/lib/server/imagekit";
import { getCareers } from "@/lib/content";
import { GENERAL_APPLICATION, checkResume, type ApplicationFormState } from "@/lib/careers";

const MAX_PER_HOUR = 5;

/** Saves a job / volunteer application from /careers, with the resume as a private ImageKit file. */
export async function submitApplication(_prev: ApplicationFormState, form: FormData): Promise<ApplicationFormState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values = {
    name: get("name"),
    phone: get("phone"),
    email: get("email"),
    career: get("career"),
    message: get("message"),
  };

  // Hidden field that people never see; bots that fill every input get a fake success.
  if (get("website")) return { ok: true };

  if (!values.name || values.name.length > 120) return { values, error: "Please enter your name." };
  if (!/^\+?[\d\s-]{7,20}$/.test(values.phone)) return { values, error: "Please enter a valid phone number." };
  if (values.email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 200))
    return { values, error: "Please enter a valid email, or leave it empty." };
  if (values.message.length > 3000) return { values, error: "Please keep the message under 3000 characters." };

  let opening: { id: number | null; title: string; kind: "Job" | "Volunteer" | "General" };
  if (values.career === GENERAL_APPLICATION) {
    opening = { id: null, title: "General application", kind: "General" };
  } else {
    const c = (await getCareers()).find((x) => String(x.id) === values.career);
    if (!c) return { values, error: "Please choose what you are applying for." };
    opening = { id: c.id, title: c.title, kind: c.kind };
  }

  const resume = checkResume(form.get("resume"));
  if (resume.error) return { values, error: resume.error };
  if (opening.kind === "Job" && !resume.file) return { values, error: "Please attach your resume for a job application." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || null;
  if (ip) {
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await db()
      .from("career_applications")
      .select("id", { count: "exact", head: true })
      .eq("ip", ip)
      .gte("created_at", since);
    if ((count ?? 0) >= MAX_PER_HOUR)
      return { values, error: "We have received several applications from you already. Please call or WhatsApp us instead." };
  }

  let uploaded: Uploaded | undefined;
  if (resume.file) {
    try {
      uploaded = await uploadFile(resume.file, "careers", { private: true });
    } catch (err) {
      console.error("Resume upload failed", err);
      return { values, error: "Sorry, your resume could not be uploaded. Please try again." };
    }
  }

  const { error } = await db()
    .from("career_applications")
    .insert({
      career_id: opening.id,
      career_title: opening.title,
      kind: opening.kind,
      name: values.name,
      phone: values.phone,
      email: values.email.toLowerCase() || null,
      message: values.message || null,
      resume_file_id: uploaded?.fileId ?? null,
      resume_file_path: uploaded?.filePath ?? null,
      resume_name: resume.file?.name.slice(-120) ?? null,
      ip,
    });
  if (error) {
    console.error("Application insert failed", error);
    await deleteFile(uploaded?.fileId);
    return { values, error: "Sorry, your application could not be sent. Please call or WhatsApp us." };
  }
  return { ok: true };
}
