import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/server/auth";
import { getApplication } from "@/lib/server/careers";
import { signedUrl } from "@/lib/server/imagekit";

/** Opens an applicant's private resume through a 5-minute signed ImageKit URL. */
export async function GET(_req: Request, { params }: RouteContext<"/admin/applications/[id]/resume">) {
  if (!(await getAdmin())) return new NextResponse("Unauthorized", { status: 401 });

  const id = Number((await params).id);
  const a = Number.isInteger(id) && id > 0 ? await getApplication(id) : null;
  if (!a?.resume_file_path) return new NextResponse("No resume for this application", { status: 404 });

  return NextResponse.redirect(signedUrl(a.resume_file_path), { headers: { "Cache-Control": "no-store" } });
}
