import Link from "next/link";
import { formatDateTime } from "@/lib/format";
import { Card, Field, PageHeader, Pill, inputClass } from "@/components/admin/ui";
import { AutopilotRun } from "@/components/admin/autopilot-run";
import { SaveRow } from "@/components/admin/save-row";
import { TopicsField } from "@/components/admin/topics-field";
import { getAiStatus } from "@/lib/ai-settings";
import { getAutopilot, MAX_POSTS_PER_WEEK, MIN_HOURS_BETWEEN_RUNS } from "@/lib/autopilot";
import { BLOG_CATEGORIES } from "@/lib/blog-categories";
import { saveAutopilotAction } from "@/app/admin/actions";

export default async function AutopilotPage() {
  const [cfg, ai] = await Promise.all([getAutopilot(), getAiStatus()]);
  const providerName =
    ai.provider === "anthropic" ? "Anthropic" : ai.base_url || "OpenAI-compatible";

  return (
    <>
      <PageHeader
        title="Blog autopilot"
        subtitle="The brief the AI writes from, and how often it runs."
        action={
          <Pill tone={cfg.enabled ? "good" : "neutral"}>
            {cfg.enabled ? "On" : "Off"}
          </Pill>
        }
      />

      {!ai.keySet ? (
        <p className="mb-5 rounded-2xl bg-amber-50 px-5 py-4 text-[15px] leading-[1.7] text-amber-800">
          <strong className="font-medium">AI is not connected yet.</strong> Add a
          provider and key under{" "}
          <Link href="/admin/settings" className="underline">
            Settings → AI connection
          </Link>
          . Everything on this page can be set up first.
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <form action={saveAutopilotAction}>
          <Card className="space-y-5">
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                name="enabled"
                defaultChecked={cfg.enabled}
                className="size-4 accent-[#3300ea]"
              />
              <span className="text-[15px] text-[#1e1e1e]">
                Write posts automatically
              </span>
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="How often (hours)">
                <input
                  name="every_hours"
                  type="number"
                  min={MIN_HOURS_BETWEEN_RUNS}
                  defaultValue={Math.max(cfg.every_hours, MIN_HOURS_BETWEEN_RUNS)}
                  className={inputClass}
                />
                <span className="mt-1.5 block text-[13px] text-muted">
                  At least {MIN_HOURS_BETWEEN_RUNS} hours, and never more than {MAX_POSTS_PER_WEEK} published posts in any 7 days, so posts don&apos;t compete with each other in search. Every new post is checked against all existing titles and skipped if it repeats one.
                </span>
              </Field>
              <Field label="Length (words)">
                <input
                  name="words"
                  type="number"
                  min={200}
                  step={50}
                  defaultValue={cfg.words}
                  className={inputClass}
                />
              </Field>
            </div>

            <TopicsField initial={cfg.topics} />
            <p className="text-[13px] text-muted">
              Scheduled posts rotate through {BLOG_CATEGORIES.map((category) => category.name).join(", ")}.
            </p>

            <Field label="Who it is written for">
              <input
                name="audience"
                defaultValue={cfg.audience}
                className={inputClass}
              />
            </Field>

            <Field label="Tone">
              <textarea
                name="tone"
                rows={2}
                defaultValue={cfg.tone}
                className={`${inputClass} resize-y`}
              />
            </Field>

            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                name="auto_publish"
                defaultChecked={cfg.auto_publish}
                className="size-4 accent-[#3300ea]"
              />
              <span className="text-[15px] text-[#1e1e1e]">
                Publish immediately instead of saving a draft
              </span>
            </label>

            <SaveRow />
          </Card>
        </form>

        <div className="space-y-5">
          <Card>
            <h2 className="mb-4 text-[16px] font-medium text-[#1e1e1e]">Try it</h2>
            <AutopilotRun />
          </Card>

          <Card>
            <h2 className="mb-4 text-[16px] font-medium text-[#1e1e1e]">Schedule</h2>
            <dl className="space-y-2.5 text-[15px]">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Writing with</dt>
                <dd className="truncate text-right text-[#1e1e1e]">
                  {providerName}
                  {ai.keySet ? "" : " (no key)"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Model</dt>
                <dd className="truncate text-right text-[#1e1e1e]">{ai.model}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Last run</dt>
                <dd className="text-[#1e1e1e]">
                  {cfg.last_run_at
                    ? formatDateTime(cfg.last_run_at)
                    : "never"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Next run</dt>
                <dd className="text-[#1e1e1e]">
                  {cfg.next_run_at
                    ? formatDateTime(cfg.next_run_at)
                    : "—"}
                </dd>
              </div>
            </dl>

            {cfg.last_error ? (
              <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">
                {cfg.last_error}
              </p>
            ) : null}

            <p className="mt-4 text-[13px] leading-[1.7] text-muted">
              The hourly GitHub Actions workflow needs the{" "}
              <code className="rounded bg-page px-1.5 py-0.5">CRON_SECRET</code>{" "}
              repository secret to match the deployed site. It defaults to the public site URL.
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
