import { sql } from "./db";

/**
 * Every website form submission — the footer's newsletter and the blog's "tell
 * us what you need" — kept in our own table as well as sent to GHL, so the
 * team can see what came in from the admin (Form submissions) and nothing is
 * lost when GHL is down or not connected.
 */

export type Submission = {
  id: string;
  form: "footer" | "blog";
  name: string;
  email: string;
  phone: string;
  business: string;
  industry: string;
  message: string;
  page: string;
  /** sent: in GHL · failed: GHL refused it · off: GHL not connected. */
  ghl: "sent" | "failed" | "off";
  emailDelivery: "pending" | "sent" | "failed" | "off" | null;
  createdAt: string;
};

export type SubmissionFields = Omit<Submission, "id" | "createdAt" | "ghl" | "emailDelivery">;

export async function saveSubmission(s: SubmissionFields) {
  const [row] = await sql`
    insert into form_submissions (form, name, email, phone, business, industry, message, page)
    values (${s.form}, ${s.name}, ${s.email}, ${s.phone}, ${s.business}, ${s.industry}, ${s.message}, ${s.page})
    returning id`;
  return row.id as string;
}

export async function markSubmission(id: string, ghl: Submission["ghl"]) {
  await sql`update form_submissions set ghl = ${ghl} where id = ${id}`;
}

export async function saveBlogInquiry(id: string, s: SubmissionFields) {
  const [row] = await sql`
    insert into form_submissions (id, form, name, email, phone, business, industry, message, page, email_delivery)
    values (${id}, 'blog', ${s.name}, ${s.email}, ${s.phone}, ${s.business}, ${s.industry}, ${s.message}, ${s.page}, 'pending')
    on conflict (id) do update set id = excluded.id
    where form_submissions.form = excluded.form
      and (form_submissions.name, form_submissions.email, form_submissions.phone,
           form_submissions.business, form_submissions.industry, form_submissions.message, form_submissions.page)
        = (excluded.name, excluded.email, excluded.phone, excluded.business,
           excluded.industry, excluded.message, excluded.page)
    returning ghl, email_delivery`;

  if (!row) return null;
  return {
    ghl: row.ghl as Submission["ghl"],
    emailDelivery: row.email_delivery as Submission["emailDelivery"],
  };
}

export async function markBlogInquiry(
  id: string,
  ghl: Submission["ghl"],
  emailDelivery: NonNullable<Submission["emailDelivery"]>,
) {
  await sql`
    update form_submissions set
      ghl = case when ghl = 'sent' then ghl else ${ghl} end,
      email_delivery = case when email_delivery = 'sent' then email_delivery else ${emailDelivery} end
    where id = ${id}`;
}

export async function listSubmissions(limit = 200): Promise<Submission[]> {
  const rows = await sql`
    select id, form, name, email, phone, business, industry, message, page, ghl,
      to_jsonb(form_submissions)->>'email_delivery' as email_delivery, created_at
    from form_submissions
    order by created_at desc
    limit ${limit}`;
  return rows.map((row) => ({
    id: row.id,
    form: row.form,
    name: row.name,
    email: row.email,
    phone: row.phone,
    business: row.business,
    industry: row.industry,
    message: row.message,
    page: row.page,
    ghl: row.ghl,
    emailDelivery: row.email_delivery,
    createdAt: row.created_at,
  }));
}
