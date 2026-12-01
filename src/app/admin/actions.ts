"use server";

import { redirect } from "next/navigation";
import { endSession } from "@/lib/server/auth";

export async function logout() {
  await endSession();
  redirect("/admin/login");
}
