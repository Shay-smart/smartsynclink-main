import { createHash, timingSafeEqual } from "node:crypto";
import { Pool } from "pg";

// One-time backup/wipe before leaving this database. The repo is public, so
// only the sha256 of the access token lives here; the token was handed over
// privately. Delete this file and both routes once done.
const TOKEN_SHA256 = "fe30e96994abc67a37a58d3d75119d48ede413dbb5e9aac7314a6b044112a0c0";

export function tokenOk(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const got = createHash("sha256").update(token).digest();
  return timingSafeEqual(got, Buffer.from(TOKEN_SHA256, "hex"));
}

export function openPool() {
  return new Pool({
    // node-postgres does not implement channel_binding (see lib/auth.ts)
    connectionString: (process.env.DATABASE_URL ?? "").replace(/[?&]channel_binding=[^&]*/, ""),
    max: 1,
  });
}

export const q = (name: string) => `"${name.replace(/"/g, '""')}"`;

type Table = { oid: number; schema: string; name: string };

/** Every user table, parents before the tables whose foreign keys point at them. */
export async function listTables(pool: Pool) {
  const { rows: tables } = await pool.query<Table>(`
    select c.oid::int as oid, n.nspname as schema, c.relname as name
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where c.relkind in ('r', 'p')
      and n.nspname not in ('pg_catalog', 'information_schema') and n.nspname not like 'pg_%'
    order by n.nspname, c.relname`);
  const { rows: fks } = await pool.query<{ child: number; parent: number }>(
    "select conrelid::int as child, confrelid::int as parent from pg_constraint where contype = 'f'",
  );

  const sorted: Table[] = [];
  const done = new Set<number>();
  const visit = (t: Table, path: Set<number>) => {
    if (done.has(t.oid) || path.has(t.oid)) return; // FK cycle: order is best-effort
    path.add(t.oid);
    for (const fk of fks) {
      const parent = tables.find((p) => p.oid === fk.parent);
      if (fk.child === t.oid && parent && parent.oid !== t.oid) visit(parent, path);
    }
    done.add(t.oid);
    sorted.push(t);
  };
  tables.forEach((t) => visit(t, new Set()));
  return sorted;
}
