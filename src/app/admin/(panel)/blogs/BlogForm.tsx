"use client";

import { useActionState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import type { Blog } from "@/lib/blogs";
import { todayIST } from "@/lib/donations";
import { Field, buttonClass, inputClass } from "../../_components/form";
import PhotoInput from "../../_components/PhotoInput";
import { useKeepValuesSubmit } from "../../_components/useKeepValuesSubmit";
import type { BlogFormState } from "./actions";

/** Edits a blog post, or creates one when `blog` is not given. */
export default function BlogForm({
  blog: b,
  action,
  submitLabel = "Save post",
}: {
  blog?: Blog;
  action: (prev: BlogFormState, form: FormData) => Promise<BlogFormState>;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const onSubmit = useKeepValuesSubmit(formAction);

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-[240px_1fr]">
          <div>
            <span className="mb-1.5 block text-sm font-bold text-navy-900">
              Cover photo{!b && <span className="text-brand-orange"> *</span>}
            </span>
            <PhotoInput key={b?.cover.src ?? "new"} name="cover" current={b?.cover} required={!b} aspect="aspect-[16/9]" />
            <p className="mt-1.5 text-xs text-slate-500">Shown on the blog card and at the top of the post.</p>
          </div>
          <div className="grid gap-5">
            <Field label="Title" required>
              <input name="title" defaultValue={b?.title} required maxLength={160} className={inputClass} />
            </Field>
            <Field label="Summary" hint="2–3 lines shown on the blog list and when the link is shared.">
              <textarea name="summary" defaultValue={b?.summary} rows={3} maxLength={400} className={`${inputClass} resize-y`} />
            </Field>
            <Field label="Date" hint="Shown on the post. Newest dates appear first.">
              <input
                type="date"
                name="published_on"
                defaultValue={b?.publishedOn ?? todayIST()}
                required
                className={`${inputClass} sm:max-w-56`}
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-5 ring-1 ring-slate-200 sm:p-7">
        <Field
          label="Post text"
          hint={
            <>
              Leave an empty line between paragraphs. Start a line with <code className="font-bold">## </code> for a
              heading. Put <code className="font-bold">[photo 1]</code> on its own line to show photo 1 there
              {b ? " (photos are added below)" : " (you can add photos after saving)"}; photos not placed in the text
              appear at the end.
            </>
          }
        >
          <textarea
            name="body"
            defaultValue={b?.body}
            rows={18}
            maxLength={50000}
            className={`${inputClass} resize-y font-mono text-[15px] leading-relaxed`}
            placeholder={"First paragraph…\n\n## A heading\n\nAnother paragraph…\n\n[photo 1]"}
          />
        </Field>

        <label className="mt-6 flex items-start gap-3">
          <input type="checkbox" name="published" defaultChecked={b?.published ?? false} className="mt-1 size-4 accent-brand-orange" />
          <span>
            <span className="block text-sm font-bold text-navy-900">Publish on the website</span>
            <span className="block text-sm text-slate-500">Leave unticked to keep it as a draft that only admins see.</span>
          </span>
        </label>
      </section>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-5 py-3.5 font-semibold text-red-700">
          {state.error}
        </p>
      )}
      {state.ok && !pending && (
        <p role="status" className="flex items-center gap-2 rounded-2xl bg-green-50 px-5 py-3.5 font-semibold text-green-800">
          <CheckCircle2 className="size-5" /> Saved.
        </p>
      )}
      <button type="submit" disabled={pending} className={buttonClass.primary}>
        <Save className="size-4" /> {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
