import { auth } from "@/lib/auth";
import { sql } from "@/lib/db";

// One-time admin setup, delete this file once the admin can sign in.
// The repo is public, so only the scrypt hash of the password lives here
// (better-auth's own format); the plain password was handed over privately.
export const dynamic = "force-dynamic";

const EMAIL = "admin@smartsynclink.com";
const PASSWORD_HASH = "012baf236f5eaaddc082e8d6ba96e520:ee700723e314fef8f2612d2fabe2964dd5caaab9c9b8b813c593a5b73015720d73a8b14f45941158d4856f02cf87150662504d525e77c152113fdfe7951f411b";

export async function GET() {
  const ctx = await auth.$context;
  const found = await ctx.internalAdapter.findUserByEmail(EMAIL, { includeAccounts: true });

  let userId = found?.user.id;
  if (!userId) {
    const user = await ctx.internalAdapter.createUser({ email: EMAIL, name: "Admin", emailVerified: true }, { method: "email-password" });
    userId = user.id;
  }
  if (found?.accounts.some((a) => a.providerId === "credential")) {
    await ctx.internalAdapter.updatePassword(userId, PASSWORD_HASH);
  } else {
    // issuer must match what sign-in looks up (better-auth 1.7 createLocalAccountIssuer)
    await ctx.internalAdapter.linkAccount({
      userId,
      providerId: "credential",
      issuer: "local:credential",
      accountId: userId,
      password: PASSWORD_HASH,
    });
  }
  await sql`update neon_auth."user" set role = 'admin' where email = ${EMAIL}`;

  return new Response(`Admin ready: ${EMAIL}. Sign in at /admin/login`);
}
