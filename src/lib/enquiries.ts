// Contact-form enquiries: shared by the public form, its server action and the admin inbox.

export const ENQUIRY_TOPICS = ["General", "Donation", "Volunteering", "CSR Partnership", "Course Enrolment"] as const;
export type EnquiryTopic = (typeof ENQUIRY_TOPICS)[number];

export const ENQUIRY_STATUSES = ["New", "Contacted", "Closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type Enquiry = {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  topic: EnquiryTopic;
  message: string;
  status: EnquiryStatus;
  notes: string | null;
  created_at: string;
};

export type EnquiryFormState = {
  ok?: boolean;
  error?: string;
  values?: { name: string; phone: string; email: string; topic: string; message: string };
};
