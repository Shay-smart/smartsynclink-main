import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { claimRun, getAutopilot, recordRun } from "@/lib/autopilot";
import { writeAutopilotPost } from "@/lib/blog-writer";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Scheduled blog writer. Deliberately provider-agnostic: it is a plain
 * authenticated GET, so Vercel Cron, GitHub Actions, cron-job.org, or a crontab
 * with curl all drive it the same way.
 *
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://site/api/cron/autopilot
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not set" }, { status: 500 });
  }
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  // the slot is taken first: a run the platform kills mid-write would otherwise
  // leave the schedule untouched and fail again on every tick after it
  if (!(await claimRun())) {
    const cfg = await getAutopilot();
    return NextResponse.json({
      skipped: cfg.enabled ? "not due yet" : "autopilot is off",
      next_run_at: cfg.next_run_at,
    });
  }

  const cfg = await getAutopilot();

  try {
    const post = await writeAutopilotPost(cfg);

    await recordRun(null);
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");
    revalidatePath("/admin/blog");

    return NextResponse.json({
      created: post.id,
      title: post.title,
      category: post.category,
      status: post.status,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Record the failure so the dashboard shows it and the next slot is set,
    // otherwise a broken key would retry on every single cron tick.
    await recordRun(message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
