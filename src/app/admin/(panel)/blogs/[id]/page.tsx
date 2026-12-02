import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/server/auth";
import { getAllBlogs } from "@/lib/content";
import { blogHref } from "@/lib/blogs";
import PageHeader from "../../../_components/PageHeader";
import ActionButton from "../../../_components/ActionButton";
import AddPhotoForm from "../../../_components/AddPhotoForm";
import { buttonClass } from "../../../_components/form";
import BlogForm from "../BlogForm";
import { addBlogPhoto, deleteBlog, removeBlogPhoto, saveBlog } from "../actions";

export default async function EditBlogPage({ params, searchParams }: PageProps<"/admin/blogs/[id]">) {
  await requireAdmin();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const b = (await getAllBlogs()).find((x) => String(x.id) === id);
  if (!b) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        title={b.title}
        subtitle={<Link href="/admin/blogs" className="text-brand-blue hover:underline">← All posts</Link>}
        actions={
          b.published ? (
            <a href={blogHref(b)} target="_blank" rel="noopener noreferrer" className={buttonClass.secondary}>
              View on website ↗
            </a>
          ) : undefined
        }
      />

      {sp.created && (
        <p role="status" className="flex items-center gap-2 rounded-2xl bg-green-50 px-5 py-3.5 font-semibold text-green-800 ring-1 ring-green-200">
          <CheckCircle2 className="size-5 shrink-0" />
          Post created{b.published ? " and published" : " as a draft"}. Add photos below if the post needs them.
        </p>
      )}
      {!b.published && (
        <p className="rounded-2xl bg-amber-50 px-5 py-3.5 text-sm text-amber-900 ring-1 ring-amber-200">
          <strong>Draft:</strong> this post is not on the website. Tick “Publish on the website” and save when it is ready.
        </p>
      )}

      <BlogForm blog={b} action={saveBlog.bind(null, b.id)} />

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Photos in the post</h2>
        <p className="mt-1 text-sm text-slate-500">
          Write the photo&apos;s code, e.g. <code className="font-bold">[photo 1]</code>, on its own line in the post text
          where it should appear. Removing a photo renumbers the ones after it, so check the codes in the text.
        </p>
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {b.images.map((img, i) => (
            <li key={img.src} className="overflow-hidden rounded-2xl ring-1 ring-slate-200">
              <div className="relative aspect-[4/3] bg-slate-100">
                <Image src={img} alt="" fill sizes="(min-width: 1024px) 30vw, 45vw" className="object-cover" />
              </div>
              <div className="flex items-center justify-between gap-2 p-2 pl-3">
                <code className="rounded-md bg-slate-100 px-2 py-1 text-sm font-bold text-navy-900 select-all">[photo {i + 1}]</code>
                <ActionButton
                  action={removeBlogPhoto.bind(null, b.id, img.src)}
                  confirm={`Remove photo ${i + 1} from this post?`}
                  label="Remove photo"
                  className="grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-red-600"
                >
                  <Trash2 className="size-4" />
                </ActionButton>
              </div>
            </li>
          ))}
          <li className="rounded-2xl border-2 border-dashed border-slate-200 p-3">
            <AddPhotoForm action={addBlogPhoto.bind(null, b.id)} />
          </li>
        </ul>
      </section>

      <section className="rounded-3xl border border-red-100 bg-white p-5 sm:p-7">
        <h2 className="font-display text-lg font-bold text-navy-900">Delete this post</h2>
        <p className="mt-1 text-sm text-slate-600">Removes the post and its photos for good.</p>
        <div className="mt-4">
          <ActionButton
            action={deleteBlog.bind(null, b.id)}
            confirm={`Delete “${b.title}” and its photos? This cannot be undone.`}
            className={buttonClass.danger}
          >
            <Trash2 className="size-4" /> Delete post
          </ActionButton>
        </div>
      </section>
    </div>
  );
}
