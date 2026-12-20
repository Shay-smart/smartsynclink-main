"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { runAutopilotAction } from "@/app/admin/actions";
import { BLOG_CATEGORIES } from "@/lib/blog-categories";
import { Btn, Field, inputClass } from "./ui";

type Result = Awaited<ReturnType<typeof runAutopilotAction>> | null;

export function AutopilotRun() {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Result>(null);

  return (
    <form
      action={(form) => {
        setResult(null);
        start(async () => setResult(await runAutopilotAction(form)));
      }}
      className="space-y-4"
    >
      <Field label="Category" hint="Automatic uses the topic's industry or the next category in the rotation.">
        <select name="category" className={inputClass}>
          <option value="">Automatic</option>
          {BLOG_CATEGORIES.map((category) => (
            <option key={category.name} value={category.name}>{category.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Topic" hint="Leave blank to use a topic for the selected category.">
        <input
          name="topic"
          placeholder="e.g. What a missed call actually costs a contractor"
          className={inputClass}
        />
      </Field>

      <Btn type="submit" disabled={pending}>
        {pending ? "Writing…" : "Write one now"}
      </Btn>

      {result?.ok ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-[14px] text-emerald-800">
          Wrote “{result.title}” in {result.category} as {result.status === "published" ? "a published post" : "a draft"}.{" "}
          <Link href="/admin/blog" className="underline">
            Open the blog
          </Link>
          .
        </p>
      ) : null}

      {result && !result.ok ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700"
        >
          {result.error}
        </p>
      ) : null}
    </form>
  );
}
