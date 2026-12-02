import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { getAllBlogs } from "@/lib/content";
import { blogHref, formatBlogDate } from "@/lib/blogs";
import PageHeader from "../../_components/PageHeader";
import ActionButton from "../../_components/ActionButton";
import { buttonClass } from "../../_components/form";
import { setBlogPublished } from "./actions";

export default async function AdminBlogsPage() {
  await requireAdmin();
  const blogs = await getAllBlogs();
  const live = blogs.filter((b) => b.published).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Blogs"
        subtitle={`${blogs.length} post${blogs.length === 1 ? "" : "s"}, ${live} published. Published posts appear on the Blog page (linked in the footer).`}
        actions={
          <Link href="/admin/blogs/new" className={buttonClass.primary}>
            <Plus className="size-4" /> New post
          </Link>
        }
      />

      {blogs.length === 0 ? (
        <div className="rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-slate-200">
          <p className="font-display text-xl font-bold text-navy-900">No posts yet</p>
          <p className="mt-2 text-slate-600">Until a post is published, the Blog page says posts are coming soon.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {blogs.map((b) => (
            <li key={b.id} className="overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200">
              <div className="relative aspect-[16/9] bg-slate-100">
                <Image
                  src={b.cover}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 95vw"
                  className={`object-cover ${b.published ? "" : "grayscale"}`}
                />
                <span
                  className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold ${
                    b.published ? "bg-green-600 text-white" : "bg-navy-900 text-white"
                  }`}
                >
                  {b.published ? "Published" : "Draft"}
                </span>
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold text-slate-500">{formatBlogDate(b.publishedOn)}</p>
                <h2 className="mt-1 font-display text-lg font-bold text-navy-900">{b.title}</h2>
                {b.summary && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{b.summary}</p>}
                <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold">
                  <Link
                    href={`/admin/blogs/${b.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange px-4 py-2 text-white hover:bg-brand-orange-dark"
                  >
                    <Pencil className="size-4" /> Edit
                  </Link>
                  {b.published && (
                    <a href={blogHref(b)} target="_blank" rel="noopener noreferrer" className="py-2 text-brand-blue hover:underline">
                      View ↗
                    </a>
                  )}
                  <span className="ml-auto">
                    <ActionButton
                      action={setBlogPublished.bind(null, b.id, !b.published)}
                      label={b.published ? "Unpublish (back to draft)" : "Publish"}
                      className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900"
                    >
                      {b.published ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </ActionButton>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
