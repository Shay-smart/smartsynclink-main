# Blog inquiry delivery

Blog inquiries send an email to `info@smartsynclink.com` and create a GoHighLevel opportunity. The website admin's **Form submissions** page shows each destination's status.

Set the following server environment variables in the hosting project and in `.env.local` when testing locally.

| Variable | Value |
| --- | --- |
| `GHL_API_TOKEN` | HighLevel sub-account private integration token with `contacts.write` and `opportunities.write`. Keep the existing booking scopes when updating a shared token. |
| `GHL_LOCATION_ID` | HighLevel sub-account ID for SmartSync Link. |
| `GHL_BLOG_PIPELINE_ID` | ID of the HighLevel pipeline for blog leads. |
| `GHL_BLOG_PIPELINE_STAGE_ID` | ID of the initial lead stage in that pipeline. |
| `RESEND_API_KEY` | API key with sending access for the notification sender. |
| `RESEND_FROM_EMAIL` | Notification sender on a Resend-verified domain, such as `SmartSync Link <leads@smartsynclink.com>`. |

You can retrieve the pipeline and stage IDs with the Get Pipelines endpoint using `opportunities.readonly`. With duplicate opportunities disabled in HighLevel, later inquiries from the same contact retain the existing opportunity and its stage. Review any legacy `inquiry-blog` tag workflow for duplicate email or opportunity actions when enabling direct delivery. [HighLevel Get Pipelines](https://marketplace.gohighlevel.com/docs/ghl/opportunities/get-pipelines/)

Run this one-time, idempotent migration against the existing application database. `npm run db:setup` also applies it when setting up a database.

```sql
alter table form_submissions add column if not exists email_delivery text;
```

After deploying with these variables, submit a test inquiry and check the recipient inbox, the HighLevel opportunity and the website admin's submission record. Email status tracks acceptance by Resend. [Resend Send Email](https://resend.com/docs/api-reference/emails/send-email)
