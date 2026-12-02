import Link from "next/link";
import { requireAdmin } from "@/lib/server/auth";
import PageHeader from "../../../_components/PageHeader";
import BlogForm from "../BlogForm";
import { createBlog } from "../actions";

export default async function NewBlogPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader
        title="New blog post"
        subtitle={<Link href="/admin/blogs" className="text-brand-blue hover:underline">← All posts</Link>}
      />
      <BlogForm action={createBlog} submitLabel="Create post" />
    </div>
  );
}
