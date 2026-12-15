import { randomUUID } from "node:crypto";
import { z } from "zod";
import { addContactTags, addNote, createInquiryOpportunity, GhlError, ghlReady, subscribeContact } from "@/lib/ghl";
import { markBlogInquiry, markSubmission, saveBlogInquiry, saveSubmission, type SubmissionFields } from "@/lib/submissions";

export const maxDuration = 30;

const inbox = "info@smartsynclink.com";
const deliveryError = "That didn't go through. Please try again.";

const Signup = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(160),
  where: z.enum(["footer", "blog"]),
  page: z.string().max(200).optional(),
  phone: z.string().trim().max(30).regex(/^[+\d\s().-]*$/).optional(),
  business: z.string().trim().max(120).optional(),
  industry: z.string().trim().max(60).optional(),
  message: z.string().trim().max(2000).optional(),
  requestId: z.uuid().optional(),
  website: z.string().max(200).optional(),
  company: z.string().max(200).optional(),
});

class EmailError extends Error {
  constructor(readonly status: number) {
    super("Inquiry email request failed");
  }
}

function logFailure(action: string, error: unknown) {
  const detail = error instanceof GhlError || error instanceof EmailError
    ? error.status
    : error instanceof Error ? error.name : "Unknown error";
  console.error(`${action} failed`, detail);
}

function contactFor(submission: SubmissionFields) {
  const source = submission.form === "blog" ? "Website inquiry" : "Website newsletter";
  const page = submission.page ? `, ${submission.page}` : "";
  return {
    name: submission.name,
    email: submission.email,
    phone: submission.phone,
    companyName: submission.business,
    source: `${source} (${submission.form}${page})`,
  };
}

function tagsFor(submission: SubmissionFields) {
  const tags = submission.form === "blog" ? ["website-inquiry", "inquiry-blog"] : ["newsletter", "newsletter-footer"];
  const industry = submission.industry.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  if (industry) tags.push(`industry-${industry}`);
  return tags;
}

async function sendInquiryEmail(submission: SubmissionFields, id: string, apiKey: string, from: string) {
  const text = [
    `Name: ${submission.name}`,
    `Email: ${submission.email}`,
    `Phone: ${submission.phone || "—"}`,
    `Business: ${submission.business || "—"}`,
    `Industry: ${submission.industry || "—"}`,
    `Page: ${submission.page || "/blog"}`,
    "",
    submission.message,
  ].join("\n");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `blog-inquiry/${id}`,
    },
    body: JSON.stringify({ from, to: [inbox], reply_to: submission.email, subject: "New SmartSync Link blog inquiry", text }),
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new EmailError(response.status);
  const receipt = await response.json().catch(() => null);
  if (!receipt?.id) throw new EmailError(502);
}

async function syncBlogInquiry(submission: SubmissionFields, pipelineId?: string, stageId?: string) {
  const contactId = await subscribeContact(contactFor(submission), []);
  // a pipeline card only when one is configured; the contact, tags and note
  // reach GHL either way
  if (pipelineId && stageId) await createInquiryOpportunity(contactId, submission.name, pipelineId, stageId);

  const tasks = [addContactTags(contactId, tagsFor(submission)).catch((error) => logFailure("Inquiry tags", error))];
  const details = [
    "Website blog inquiry",
    submission.business && `Business: ${submission.business}`,
    submission.industry && `Industry: ${submission.industry}`,
    submission.page && `Page: ${submission.page}`,
    submission.message,
  ].filter(Boolean).join("\n");
  tasks.push(addNote(contactId, details).catch((error) => logFailure("Inquiry note", error)));
  await Promise.all(tasks);
}

async function deliver(action: string, send?: () => Promise<void>) {
  if (!send) {
    console.error(`${action} is missing configuration`);
    return "off" as const;
  }
  try {
    await send();
    return "sent" as const;
  } catch (error) {
    logFailure(action, error);
    return "failed" as const;
  }
}

async function handleBlogInquiry(submission: SubmissionFields, id: string) {
  const stored = await saveBlogInquiry(id, submission).catch((error) => {
    logFailure("Inquiry storage", error);
    return undefined;
  });
  if (stored === null) return Response.json({ error: deliveryError }, { status: 409 });

  const pipelineId = process.env.GHL_BLOG_PIPELINE_ID?.trim();
  const stageId = process.env.GHL_BLOG_PIPELINE_STAGE_ID?.trim();
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  const [ghl, email] = await Promise.all([
    stored?.ghl === "sent" ? "sent" as const : deliver("Blog inquiry pipeline",
      ghlReady() ? () => syncBlogInquiry(submission, pipelineId, stageId) : undefined),
    stored?.emailDelivery === "sent" ? "sent" as const : deliver("Blog inquiry email",
      apiKey && from ? () => sendInquiryEmail(submission, id, apiKey, from) : undefined),
  ]);

  if (stored) await markBlogInquiry(id, ghl, email).catch((error) => logFailure("Inquiry delivery status update", error));
  // The lead is safe once either channel has it (and it is in our own table
  // regardless). Failing the visitor because only the backup email is missing
  // told real prospects their inquiry didn't go through when it had.
  if (ghl === "sent" || email === "sent") return Response.json({ ok: true });

  const error = stored
    ? `Your inquiry was saved. Delivery is temporarily incomplete. Please try again or email ${inbox}.`
    : `Delivery is temporarily incomplete. Please try again or email ${inbox}.`;
  return Response.json({ error }, { status: ghl === "off" || email === "off" ? 503 : 502 });
}

async function handleFooterSignup(submission: SubmissionFields) {
  const id = await saveSubmission(submission).catch((error) => logFailure("Newsletter storage", error));
  const ghl = await deliver("Newsletter contact sync", ghlReady() ? async () => {
    await subscribeContact(contactFor(submission), tagsFor(submission));
  } : undefined);
  if (id && ghl !== "off") await markSubmission(id, ghl).catch((error) => logFailure("Newsletter status update", error));
  if (id || ghl === "sent") return Response.json({ ok: true });
  return Response.json({ error: deliveryError }, { status: ghl === "off" ? 503 : 502 });
}

export async function POST(request: Request) {
  const parsed = Signup.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Please check your name, email and phone number." }, { status: 400 });
  }
  const signup = parsed.data;
  if (signup.website ?? signup.company) return Response.json({ ok: true });

  const submission: SubmissionFields = {
    form: signup.where,
    name: signup.name,
    email: signup.email,
    phone: signup.phone ?? "",
    business: signup.business ?? "",
    industry: signup.industry ?? "",
    message: signup.message ?? "",
    page: signup.page ?? "",
  };

  if (submission.form === "blog") return handleBlogInquiry(submission, signup.requestId ?? randomUUID());
  return handleFooterSignup(submission);
}
