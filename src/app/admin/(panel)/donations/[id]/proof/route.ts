import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/server/auth";
import { getDonation } from "@/lib/server/donations";
import { signedUrl } from "@/lib/server/imagekit";

/** Opens a donation's private proof file through a 5-minute signed ImageKit URL. */
export async function GET(_req: Request, { params }: RouteContext<"/admin/donations/[id]/proof">) {
  if (!(await getAdmin())) return new NextResponse("Unauthorized", { status: 401 });

  const id = Number((await params).id);
  const d = Number.isInteger(id) && id > 0 ? await getDonation(id) : null;
  if (!d?.proof_file_path) return new NextResponse("No proof for this donation", { status: 404 });

  return NextResponse.redirect(signedUrl(d.proof_file_path), { headers: { "Cache-Control": "no-store" } });
}
