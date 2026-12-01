"use server";

import { headers } from "next/headers";
import { db } from "@/lib/server/db";
import { ENQUIRY_TOPICS, type EnquiryFormState, type EnquiryTopic } from "@/lib/enquiries";

const MAX_PER_HOUR = 5;

/** Saves a contact-form message for the admin inbox. */
export async function submitEnquiry(_prev: EnquiryFormState, form: FormData): Promise<EnquiryFormState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values = {
    name: get("name"),
    phone: get("phone"),
    email: get("email"),
    topic: get("topic"),
    message: get("message"),
  };

  // Hidden field that people never see; bots that fill every input get a fake success.
  if (get("website")) return { ok: true };

  if (!values.name || values.name.length > 120) return { values, error: "Please enter your name." };
  if (!/^\+?[\d\s-]{7,20}$/.test(values.phone)) return { values, error: "Please enter a valid phone number." };
  if (values.email && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email) || values.email.length > 200))
    return { values, error: "Please enter a valid email, or leave it empty." };
  if (values.message.length < 2) return { values, error: "Please write a short message." };
  if (values.message.length > 3000) return { values, error: "Please keep the message under 3000 characters." };
  const topic: EnquiryTopic = (ENQUIRY_TOPICS as readonly string[]).includes(values.topic)
    ? (values.topic as EnquiryTopic)
    : "General";

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || null;
  if (ip) {
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await db()
      .from("enquiries")
      .select("id", { count: "exact", head: true })
      .eq("ip", ip)
      .gte("created_at", since);
    if ((count ?? 0) >= MAX_PER_HOUR)
      return { values, error: "We have received several messages from you already. Please call or WhatsApp us instead." };
  }

  const { error } = await db()
    .from("enquiries")
    .insert({
      name: values.name,
      phone: values.phone,
      email: values.email.toLowerCase() || null,
      topic,
      message: values.message,
      ip,
    });
  if (error) {
    console.error("Enquiry insert failed", error);
    return { values, error: "Sorry, your message could not be sent. Please call or WhatsApp us." };
  }
  return { ok: true };
}
