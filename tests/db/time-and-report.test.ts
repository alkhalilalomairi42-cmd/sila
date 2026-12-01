import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "./harness";

let db: TestDatabase;

beforeAll(async () => {
  db = await createTestDatabase();
});

afterAll(async () => {
  await db.close();
});

type Household = { parent: string; teen: string; sibling: string };

const createHousehold = async (name: string): Promise<Household> => {
  const parent = await db.createUser("parent", `والد ${name}`);
  await db.as(parent).query("select public.create_family($1)", [`بيت ${name}`]);
  const [invite] = await db
    .as(parent)
    .query<{ code: string }>("select public.get_family_invite_code() as code");
  const teen = await db.createUser("teen", `ابن ${name}`);
  const sibling = await db.createUser("teen", `ابنة ${name}`);
  for (const member of [teen, sibling]) {
    await db.as(member).query("select public.join_family($1)", [invite?.code]);
  }
  return { parent, teen, sibling };
};

const setLimit = (actor: string, teen: string, weekday: number, weekend: number) =>
  db.as(actor).query("select public.set_screen_limit($1, $2, $3)", [teen, weekday, weekend]);

describe("screen-time limits", () => {
  it("lets a parent set a limit for their own teen, read by both", async () => {
    const { parent, teen } = await createHousehold("أ");
    await setLimit(parent, teen, 90, 150);

    const [asTeen] = await db
      .as(teen)
      .query<{ weekday_minutes: number; weekend_minutes: number }>(
        "select weekday_minutes, weekend_minutes from screen_limits where teen_id = $1",
        [teen],
      );
    expect(asTeen).toEqual({ weekday_minutes: 90, weekend_minutes: 150 });

    const asParent = await db
      .as(parent)
      .query("select 1 from screen_limits where teen_id = $1", [teen]);
    expect(asParent).toHaveLength(1);
  });

  it("updates the limit on a second call", async () => {
    const { parent, teen } = await createHousehold("ب");
    await setLimit(parent, teen, 60, 60);
    await setLimit(parent, teen, 100, 200);
    const [row] = await db.admin.query<{ weekday_minutes: number; weekend_minutes: number }>(
      "select weekday_minutes, weekend_minutes from screen_limits where teen_id = $1",
      [teen],
    );
    expect(row).toEqual({ weekday_minutes: 100, weekend_minutes: 200 });
  });

  it("refuses a teen trying to set their own limit", async () => {
    const { teen } = await createHousehold("ج");
    await expect(setLimit(teen, teen, 120, 120)).rejects.toThrow(/not_your_teen/);
  });

  it("refuses a parent from another family", async () => {
    const { teen } = await createHousehold("د");
    const other = await createHousehold("هـ");
    await expect(setLimit(other.parent, teen, 120, 120)).rejects.toThrow(/not_your_teen/);
  });

  it("rejects out-of-range minutes", async () => {
    const { parent, teen } = await createHousehold("و");
    await expect(setLimit(parent, teen, 2000, 120)).rejects.toThrow(/invalid_limit/);
  });

  it("keeps one teen's limit unreadable to a sibling", async () => {
    const { parent, teen, sibling } = await createHousehold("ز");
    await setLimit(parent, teen, 80, 80);
    const seen = await db
      .as(sibling)
      .query("select 1 from screen_limits where teen_id = $1", [teen]);
    expect(seen).toHaveLength(0);
  });
});

describe("weekly report", () => {
  const seedThisWeek = async (teen: string) => {
    const [dateRow] = await db.admin.query<{ today: string }>(
      "select (now() at time zone 'Asia/Muscat')::date as today",
    );
    const today = dateRow?.today;
    const [set] = await db.admin.query<{ id: string }>("select id from practice_sets limit 1");
    await db.admin.query(
      "insert into point_events (teen_id, source, amount, reason, earned_on) values ($1,'learning',5,'test',$2)",
      [teen, today],
    );
    await db.admin.query(
      "insert into practice_answers (teen_id, practice_date, kind, set_id, choice, is_correct) values ($1,$2,'reading',$3,0,true)",
      [teen, today, set?.id],
    );
    await db.admin.query(
      "insert into tasks (teen_id, title, category, task_date, scheduled_time, completed_at) values ($1,'مهمة','study',$2,'10:00', now())",
      [teen, today],
    );
  };

  it("shows a parent one row per teen, with this week's figures", async () => {
    const { parent, teen, sibling } = await createHousehold("ح");
    await seedThisWeek(teen);

    const rows = await db
      .as(parent)
      .query<{ teen_id: string; this_points: number; this_correct: number; this_tasks: number }>(
        "select teen_id, this_points, this_correct, this_tasks from public.weekly_report()",
      );
    const ids = rows.map((r) => r.teen_id).sort();
    expect(ids).toEqual([teen, sibling].sort());

    const teenRow = rows.find((r) => r.teen_id === teen);
    expect(teenRow).toMatchObject({ this_points: 5, this_correct: 1, this_tasks: 1 });
  });

  it("shows a teen only their own row", async () => {
    const { teen } = await createHousehold("ط");
    const rows = await db
      .as(teen)
      .query<{ teen_id: string }>("select teen_id from public.weekly_report()");
    expect(rows).toEqual([{ teen_id: teen }]);
  });

  it("shows nothing to a parent with no teens of their own", async () => {
    const lonely = await db.createUser("parent", "والد وحيد");
    await db.as(lonely).query("select public.create_family('بيت وحيد')");
    const rows = await db.as(lonely).query("select teen_id from public.weekly_report()");
    expect(rows).toHaveLength(0);
  });
});

describe("impact summary and careers", () => {
  it("totals a teen's all-time figures, visible to their parent", async () => {
    const { parent, teen } = await createHousehold("ي");
    const [dateRow] = await db.admin.query<{ today: string }>(
      "select (now() at time zone 'Asia/Muscat')::date as today",
    );
    await db.admin.query(
      "insert into point_events (teen_id, source, amount, reason, earned_on) values ($1,'learning',5,'x',$2)",
      [teen, dateRow?.today],
    );
    await db.admin.query(
      "insert into tasks (teen_id, title, category, task_date, scheduled_time, completed_at) values ($1,'م','study',$2,'10:00', now())",
      [teen, dateRow?.today],
    );

    const rows = await db
      .as(parent)
      .query<{ teen_id: string; total_points: number; total_tasks: number }>(
        "select teen_id, total_points, total_tasks from public.impact_summary()",
      );
    const row = rows.find((r) => r.teen_id === teen);
    expect(row).toMatchObject({ total_points: 5, total_tasks: 1 });
  });

  it("lets any member read the career paths", async () => {
    const { teen } = await createHousehold("ك");
    const rows = await db.as(teen).query("select 1 from career_paths");
    expect(rows.length).toBeGreaterThanOrEqual(6);
  });
});
