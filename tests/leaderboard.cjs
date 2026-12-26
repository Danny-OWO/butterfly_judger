// Run with @electric-sql/pglite installed in NODE_PATH. Uses an in-memory DB.
const { PGlite } = require("@electric-sql/pglite");
const { readFileSync } = require("node:fs");
const assert = require("node:assert/strict");
const test = require("node:test");

test("leaderboard verifies membership and counts unique ACs for all accounts", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  const admin = "00000000-0000-0000-0000-000000000001";
  const student = "00000000-0000-0000-0000-000000000002";
  await db.exec(`
    create role authenticated;
    create role anon;
    create schema auth;
    create table auth.users(id uuid primary key, email text, raw_user_meta_data jsonb, deleted_at timestamptz);
    create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
    insert into auth.users values
      ('${admin}', 'alice@test', '{}', null),
      ('${student}', 'bob@test', '{"username":"alice","admin":true}', null);
  `);
  for (const file of ["schema", "leaderboard", "leaderboard"]) {
    await db.exec(readFileSync(`supabase/${file}.sql`, "utf8"));
  }
  await db.exec(`
    insert into private.leaderboard_admins values ('${admin}');
    insert into public.submissions(user_id, problem_id, code, status, passed, total) values
      ('${student}', '101', 'x', 'AC', 1, 1),
      ('${student}', '101', 'x', 'AC', 1, 1),
      ('${student}', 'BFP001', 'x', 'AC', 1, 1),
      ('${admin}', '102', 'x', 'WA', 0, 1);
    set test.uid = '${student}';
    set role anon;
  `);
  const read = async () => (await db.query("select public.admin_leaderboard() as data")).rows[0].data;
  const denied = { code: "42501" };
  await assert.rejects(read, denied);
  await db.exec("set role authenticated");
  await assert.rejects(read, denied);
  await assert.rejects(db.exec(`insert into private.leaderboard_admins values ('${student}')`), denied);
  await db.exec(`set test.uid = '${admin}'`);
  assert.deepEqual(await read(), [
    { username: "bob", problems: ["101", "BFP001"] },
    { username: "alice", problems: [] },
  ]);
  await db.exec("reset role; delete from private.leaderboard_admins; set role authenticated");
  await assert.rejects(read, denied);
});
