"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { getDonation, getProgramOptions } from "@/lib/server/donations";
import { deleteFile, uploadFile, type Uploaded } from "@/lib/server/imagekit";
import {
  readDonationForm,
  validateDonation,
  validateProof,
  type DonationFormValues,
  type FieldErrors,
} from "@/lib/donations";

export type DonationFormState = {
  errors?: FieldErrors;
  values?: DonationFormValues;
  message?: string;
};

/** Creates a donation (id = null) or updates one. Bound with the id on the edit page. */
export async function saveDonation(
  id: number | null,
  _prev: DonationFormState,
  form: FormData,
): Promise<DonationFormState> {
  await requireAdmin();

  const values = readDonationForm(form);
  const programValues = (await getProgramOptions()).map((p) => p.value);
  const checked = validateDonation(values, programValues);
  const proof = validateProof(form.get("proof"));
  if (!checked.ok || proof.error) {
    return { values, errors: { ...(checked.ok ? {} : checked.errors), ...(proof.error ? { proof: proof.error } : {}) } };
  }

  const existing = id ? await getDonation(id) : null;
  if (id && !existing) return { values, message: "This donation no longer exists." };

  let uploaded: Uploaded | undefined;
  if (proof.file) {
    try {
      uploaded = await uploadFile(proof.file, "donations", { private: true });
    } catch (err) {
      console.error("Proof upload failed", err);
      return { values, errors: { proof: "Could not upload the proof. Please try again." } };
    }
  }
  const removeProof = !uploaded && form.get("remove_proof") === "on";

  const row = {
    ...checked.data,
    ...(uploaded
      ? { proof_file_id: uploaded.fileId, proof_file_path: uploaded.filePath }
      : removeProof
        ? { proof_file_id: null, proof_file_path: null }
        : {}),
  };

  const res = id
    ? await db().from("donations").update(row).eq("id", id).select("receipt_no").single()
    : await db().from("donations").insert(row).select("receipt_no").single();

  if (res.error) {
    console.error("Donation save failed", res.error);
    await deleteFile(uploaded?.fileId);
    return { values, message: "Could not save the donation. Please try again." };
  }

  // The old proof is removed only once the row no longer points at it.
  if (existing && (uploaded || removeProof)) await deleteFile(existing.proof_file_id);

  redirect(`/admin/donations?${id ? "updated" : "saved"}=${encodeURIComponent(res.data.receipt_no)}`);
}

export async function deleteDonation(id: number) {
  await requireAdmin();
  const existing = await getDonation(id);
  if (!existing) redirect("/admin/donations");

  const { error } = await db().from("donations").delete().eq("id", id);
  if (error) throw new Error(`Could not delete donation: ${error.message}`);
  await deleteFile(existing.proof_file_id);

  redirect(`/admin/donations?deleted=${encodeURIComponent(existing.receipt_no)}`);
}
