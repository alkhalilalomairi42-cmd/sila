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

const createHousehold = async (): Promise<Household> => {
  const parent = await db.createUser("parent", "أبو خالد");
  await db.as(parent).query("select public.create_family('بيت خالد')");
  const [invite] = await db
    .as(parent)
    .query<{ code: string }>("select public.get_family_invite_code() as code");
  const teen = await db.createUser("teen", "خالد");
  const sibling = await db.createUser("teen", "مريم");
  for (const member of [teen, sibling]) {
    await db.as(member).query("select public.join_family($1)", [invite?.code]);
  }
  return { parent, teen, sibling };
};

const addTask = async (teenId: string, title = "مراجعة الرياضيات") => {
  const [task] = await db.as(teenId).query<{ id: string; teen_id: string }>(
    `insert into tasks (title, category, task_date, scheduled_time)
     values ($1, 'study', '2026-11-29', '16:00')
     returning id, teen_id`,
    [title],
  );
  if (!task) throw new Error("Task was not created");
  return task;
};

describe("planning tasks", () => {
  it("lets a teen in a family add a task that belongs to them", async () => {
    const { teen } = await createHousehold();

    const task = await addTask(teen);

    expect(task.teen_id).toBe(teen);
  });

  it("does not let a teen add a task in someone else's name", async () => {
    const { teen, sibling } = await createHousehold();

    await expect(
      db.as(teen).execute(
        `insert into tasks (teen_id, title, category, task_date, scheduled_time)
         values ($1, 'x', 'study', '2026-11-29', '16:00')`,
        [sibling],
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("does not let a teen without a family add tasks", async () => {
    const loner = await db.createUser("teen", "وحيد");

    await expect(addTask(loner)).rejects.toThrow(/row-level security/);
  });

  it("does not let a parent add tasks", async () => {
    const { parent } = await createHousehold();

    await expect(addTask(parent)).rejects.toThrow(/row-level security/);
  });

  it("rejects a blank or overlong title", async () => {
    const { teen } = await createHousehold();

    await expect(addTask(teen, "   ")).rejects.toThrow(/check constraint/);
    await expect(addTask(teen, "م".repeat(61))).rejects.toThrow(/check constraint/);
  });

  it("is closed to visitors who are not signed in", async () => {
    await expect(db.asAnon().query("select * from tasks")).rejects.toThrow(/permission denied/);
  });
});

describe("a teen's own tasks", () => {
  it("can be completed, reopened and deleted by the teen", async () => {
    const { teen } = await createHousehold();
    const task = await addTask(teen);

    const completed = await db
      .as(teen)
      .execute("update tasks set completed_at = now() where id = $1", [task.id]);
    const reopened = await db
      .as(teen)
      .execute("update tasks set completed_at = null where id = $1", [task.id]);
    const deleted = await db.as(teen).execute("delete from tasks where id = $1", [task.id]);

    expect([completed, reopened, deleted]).toEqual([1, 1, 1]);
  });

  it("cannot be handed to another teen", async () => {
    const { teen, sibling } = await createHousehold();
    const task = await addTask(teen);

    await expect(
      db.as(teen).execute("update tasks set teen_id = $1 where id = $2", [sibling, task.id]),
    ).rejects.toThrow(/permission denied/);
  });

  it("are invisible to and untouchable by a sibling", async () => {
    const { teen, sibling } = await createHousehold();
    const task = await addTask(teen);

    const seen = await db.as(sibling).query("select id from tasks");
    const updated = await db
      .as(sibling)
      .execute("update tasks set completed_at = now() where id = $1", [task.id]);
    const deleted = await db.as(sibling).execute("delete from tasks where id = $1", [task.id]);

    expect(seen).toEqual([]);
    expect([updated, deleted]).toEqual([0, 0]);
  });
});

describe("what a parent can do with a teen's tasks", () => {
  it("reads the tasks of every teen in the family", async () => {
    const { parent, teen, sibling } = await createHousehold();
    const first = await addTask(teen);
    const second = await addTask(sibling);

    const seen = await db.as(parent).query<{ id: string }>("select id from tasks");

    expect(seen.map((row) => row.id).sort()).toEqual([first.id, second.id].sort());
  });

  it("cannot complete, edit or delete them", async () => {
    const { parent, teen } = await createHousehold();
    const task = await addTask(teen);

    const completed = await db
      .as(parent)
      .execute("update tasks set completed_at = now() where id = $1", [task.id]);
    const renamed = await db
      .as(parent)
      .execute("update tasks set title = 'x' where id = $1", [task.id]);
    const deleted = await db.as(parent).execute("delete from tasks where id = $1", [task.id]);

    expect([completed, renamed, deleted]).toEqual([0, 0, 0]);
  });

  it("sees nothing from another family", async () => {
    const { teen } = await createHousehold();
    await addTask(teen);
    const other = await createHousehold();

    const seen = await db.as(other.parent).query("select id from tasks");

    expect(seen).toEqual([]);
  });
});
