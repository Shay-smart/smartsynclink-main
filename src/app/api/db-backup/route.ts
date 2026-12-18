import { listTables, openPool, q, tokenOk } from "@/lib/db-maintenance";

// Streams every row of every table as a data-only .sql file. Restore it into a
// database that already has the tables (npm run db:setup + Neon Auth):
//   psql "<new DATABASE_URL>" -f smartsynclink-backup.sql
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const BATCH = 10; // media rows carry whole videos (up to ~4MB each)

export async function GET(request: Request) {
  if (!tokenOk(request)) return new Response("Not found", { status: 404 });

  const pool = openPool();
  const tables = await listTables(pool);
  const enc = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const write = (s: string) => controller.enqueue(enc.encode(s));
      try {
        write(`-- SmartSyncLink data backup, ${new Date().toISOString()}\nbegin;\n`);
        for (const t of tables) {
          const name = `${q(t.schema)}.${q(t.name)}`;
          write(`\n-- ${name}\n`);
          for (let offset = 0; ; offset += BATCH) {
            const { rows } = await pool.query<{ j: string }>(
              `select row_to_json(t)::text as j from ${name} t order by ctid limit ${BATCH} offset ${offset}`,
            );
            for (const { j } of rows) {
              // dollar quoting with a tag absent from the row: no escaping needed
              let tag = "row";
              while (j.includes(`$${tag}$`)) tag += "x";
              write(`insert into ${name} select * from json_populate_record(null::${name}, $${tag}$${j}$${tag}$);\n`);
            }
            if (rows.length < BATCH) break;
          }
        }
        write("\ncommit;\n-- backup complete\n");
      } catch (e) {
        // an incomplete file must never look complete: no "backup complete" line
        write(`\n-- BACKUP FAILED: ${(e as Error).message}\n`);
      } finally {
        controller.close();
        await pool.end();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/sql; charset=utf-8",
      "content-disposition": 'attachment; filename="smartsynclink-backup.sql"',
      "cache-control": "no-store",
    },
  });
}
