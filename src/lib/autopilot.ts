import { sql } from "./db";
import { RETIRED_SLUGS } from "@/content/blog-redirects";

export type Autopilot = {
  enabled: boolean;
  every_hours: number;
  topics: string[];
  tone: string;
  audience: string;
  words: number;
  auto_publish: boolean;
  model: string;
  last_run_at: string | null;
  next_run_at: string | null;
  last_error: string | null;
};

/**
 * Publishing cadence guardrails (SEO).
 *
 * Daily AI posts on the same handful of topics made the site compete with
 * itself: Google sees five pages chasing one query and ranks none of them.
 * So the autopilot now publishes at most MAX_POSTS_PER_WEEK posts in any
 * rolling 7 days, and never runs more often than every MIN_HOURS_BETWEEN_RUNS
 * hours, whatever "How often" says in the dashboard. A manual "Write one now"
 * past the cap is still written, but saved as a draft for review.
 */
export const MAX_POSTS_PER_WEEK = 2;
export const MIN_HOURS_BETWEEN_RUNS = 72;

/** How many autopilot posts went live in the last 7 days. */
export async function publishedThisWeek() {
  const rows = await sql`
    select count(*)::int as n from posts
    where source = 'autopilot' and status = 'published'
      and published_at > now() - interval '7 days'
      and slug <> all(${RETIRED_SLUGS})`;
  return rows[0].n as number;
}

export async function getAutopilot() {
  const rows = await sql`select * from blog_autopilot where id = 1`;
  return rows[0] as Autopilot;
}

export async function saveAutopilot(a: Partial<Autopilot>) {
  const current = await getAutopilot();
  const next = { ...current, ...a };
  await sql`
    update blog_autopilot set
      enabled = ${next.enabled}, every_hours = greatest(${next.every_hours}, ${MIN_HOURS_BETWEEN_RUNS}),
      topics = ${next.topics}, tone = ${next.tone}, audience = ${next.audience},
      words = ${next.words}, auto_publish = ${next.auto_publish},
      next_run_at = case when every_hours <> ${next.every_hours} and last_run_at is not null
        then last_run_at + make_interval(hours => greatest(${next.every_hours}, ${MIN_HOURS_BETWEEN_RUNS}))
        else next_run_at end,
      model = ${next.model}, updated_at = now()
    where id = 1`;
}

/** Marks a run as finished, and schedules the next one from *now*. */
export async function recordRun(error: string | null) {
  await sql`
    update blog_autopilot set
      last_run_at = now(),
      next_run_at = now() + make_interval(hours => greatest(every_hours, ${MIN_HOURS_BETWEEN_RUNS})),
      last_error  = ${error}
    where id = 1`;
}

/**
 * Takes the slot before the writing starts, and says whether it got it.
 *
 * Writing a post outlives a serverless function on the smaller plans, and a
 * function the platform kills never reaches recordRun — so next_run_at stayed
 * null, every later tick still read as due, and the cron failed on a loop
 * without ever leaving a reason behind. Moving the schedule first means a run
 * that dies costs one slot instead of every slot.
 *
 * The check and the write are one statement, so two ticks arriving together
 * cannot both take it.
 *
 * A tenth of the interval counts as on time. The cron fires once a day but
 * anywhere in its hour, so with every 24 hours a 09:40 run made the next day's
 * 09:05 tick "not due yet" — and a day was skipped every few days.
 */
export async function claimRun() {
  const rows = await sql`
    update blog_autopilot set
      last_run_at = now(),
      next_run_at = now() + make_interval(hours => greatest(every_hours, ${MIN_HOURS_BETWEEN_RUNS})),
      last_error  = 'started — no result recorded, the run did not finish'
    where id = 1
      and enabled
      and (next_run_at is null
           or next_run_at <= now() + make_interval(hours => greatest(every_hours, ${MIN_HOURS_BETWEEN_RUNS})) / 10)
      and (select count(*) from posts
           where source = 'autopilot' and status = 'published'
             and published_at > now() - interval '7 days'
             and slug <> all(${RETIRED_SLUGS})) < ${MAX_POSTS_PER_WEEK}
    returning id`;
  return rows.length > 0;
}
