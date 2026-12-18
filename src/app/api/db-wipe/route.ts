import { listTables, openPool, q, tokenOk } from "@/lib/db-maintenance";

// Irreversible: removes every table outside neon_auth and empties Neon Auth's
// tables (Neon owns their structure). Needs the token AND &confirm=DELETE-EVERYTHING.
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!tokenOk(request)) return new Response("Not found", { status: 404 });
  if (new URL(request.url).searchParams.get("confirm") !== "DELETE-EVERYTHING") {
    return new Response("Add &confirm=DELETE-EVERYTHING to the URL to really delete all data.", { status: 400 });
  }

  const pool = openPool();
  try {
    const tables = await listTables(pool);
    const auth = tables.filter((t) => t.schema === "neon_auth");
    const rest = tables.filter((t) => t.schema !== "neon_auth");

    const client = await pool.connect();
    try {
      await client.query("begin");
      if (auth.length) {
        await client.query(`truncate ${auth.map((t) => `${q(t.schema)}.${q(t.name)}`).join(", ")} cascade`);
      }
      for (const t of rest) await client.query(`drop table if exists ${q(t.schema)}.${q(t.name)} cascade`);
      await client.query("commit");
    } catch (e) {
      await client.query("rollback");
      throw e;
    } finally {
      client.release();
    }

    const left = await listTables(pool);
    return new Response(
      `Done. Removed ${rest.length} tables, emptied ${auth.length} Neon Auth tables. ` +
        `Tables left outside neon_auth: ${left.filter((t) => t.schema !== "neon_auth").length}.`,
    );
  } finally {
    await pool.end();
  }
}
