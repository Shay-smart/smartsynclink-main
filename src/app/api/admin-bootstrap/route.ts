import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";

// One-time admin setup without a local run. Credentials come only from Vercel
// env vars (never the URL), so a visitor can't choose them. Remove the env
// vars after use and this route answers 404; delete the file once done.
export const dynamic = "force-dynamic";

export async function GET() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL;
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!email || !password) return new Response("Not found", { status: 404 });

  const existing = await sql`select id from neon_auth."user" where email = ${email}`;
  if (!existing.length) {
    await auth.api.signUpEmail({ body: { email, password, name: email.split("@")[0] } });
  }
  await sql`update neon_auth."user" set role = 'admin' where email = ${email}`;

  return new Response(
    existing.length
      ? `${email} already existed: promoted to admin (password unchanged).`
      : `Admin created: ${email}. Sign in at /admin/login`,
  );
}
