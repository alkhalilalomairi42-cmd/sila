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

/** Id of the challenge at a given position in the (date-ordered) seed list. */
const openChallengeId = async (): Promise<string> => {
  const [row] = await db.admin.query<{ id: string }>(
    "select id from challenges where status = 'open' and deadline >= current_date order by deadline limit 1",
  );
  if (!row) throw new Error("No submittable challenge in the seed content");
  return row.id;
};

const closedChallengeId = async (): Promise<string> => {
  const [row] = await db.admin.query<{ id: string }>(
    "select id from challenges where status = 'closed' limit 1",
  );
  if (!row) throw new Error("No closed challenge in the seed content");
  return row.id;
};

const submit = (teenId: string, challengeId: string, url = "https://example.com/work") =>
  db.as(teenId).query<{ id: string; status: string; teen_id: string }>(
    `insert into challenge_submissions (challenge_id, work_url)
     values ($1, $2) returning id, status, teen_id`,
    [challengeId, url],
  );

describe("the challenge board", () => {
  it("has the seeded challenges", async () => {
    const [seeded] = await db.admin.query<{ companies: string[]; closed: number }>(
      `select array_agg(distinct company_name order by company_name) as companies,
              count(*) filter (where status = 'closed')::int as closed
       from challenges`,
    );

    expect(seeded?.companies).toEqual(expect.arrayContaining(["زيت عُمان", "تقني", "مذاق", "خطوة"]));
    expect(seeded?.closed).toBeGreaterThanOrEqual(1);
  });

  it("is readable by every signed-in member, teen or parent", async () => {
    const { parent, teen } = await createHousehold();

    for (const member of [parent, teen]) {
      const rows = await db.as(member).query("select id from challenges");
      expect(rows.length).toBe(4);
    }
  });

  it("is hidden from visitors who are not signed in", async () => {
    await expect(db.asAnon().query("select * from challenges")).rejects.toThrow(
      /permission denied/,
    );
  });

  it("cannot be written by any client", async () => {
    const { teen, parent } = await createHousehold();

    for (const member of [teen, parent]) {
      await expect(
        db.as(member).execute(
          `insert into challenges (company_name, company_sector, title, brief, reward_label, deadline)
           values ('x', 'y', 't', 'b', 'r', current_date + 10)`,
        ),
      ).rejects.toThrow(/permission denied/);
    }
  });
});

describe("submitting to a challenge", () => {
  it("lets a teen in a family submit their own work", async () => {
    const { teen } = await createHousehold();
    const challenge = await openChallengeId();

    const [submission] = await submit(teen, challenge);

    expect(submission).toMatchObject({ teen_id: teen, status: "submitted" });
  });

  it("refuses a second submission to the same challenge", async () => {
    const { teen } = await createHousehold();
    const challenge = await openChallengeId();
    await submit(teen, challenge);

    await expect(submit(teen, challenge)).rejects.toThrow(/duplicate key|unique/i);
  });

  it("lets a teen submit to several different challenges", async () => {
    const { teen } = await createHousehold();
    const open = await db
      .as(teen)
      .query<{ id: string }>("select id from challenges where status = 'open'");

    for (const challenge of open) {
      await submit(teen, challenge.id);
    }
    const rows = await db
      .as(teen)
      .query<{ count: number }>("select count(*)::int as count from challenge_submissions");

    expect(rows[0]?.count).toBe(3);
  });

  it("refuses a submission to a closed challenge", async () => {
    const { teen } = await createHousehold();
    const challenge = await closedChallengeId();

    await expect(submit(teen, challenge)).rejects.toThrow(/row-level security/);
  });

  it("refuses a submission past the deadline", async () => {
    const { teen } = await createHousehold();
    const [expired] = await db.admin.query<{ id: string }>(
      `insert into challenges (company_name, company_sector, title, brief, reward_label, deadline, status)
       values ('ماضٍ', 'قطاع', 'عنوان', 'وصف', 'جائزة', current_date - 1, 'open')
       returning id`,
    );

    await expect(submit(teen, expired!.id)).rejects.toThrow(/row-level security/);
  });

  it("does not let a teen submit in another teen's name", async () => {
    const { teen, sibling } = await createHousehold();
    const challenge = await openChallengeId();

    await expect(
      db.as(teen).execute(
        `insert into challenge_submissions (teen_id, challenge_id, work_url)
         values ($1, $2, 'https://x.test')`,
        [sibling, challenge],
      ),
    ).rejects.toThrow(/permission denied/);
  });

  it("does not let a teen without a family submit", async () => {
    const loner = await db.createUser("teen", "وحيد");
    const challenge = await openChallengeId();

    await expect(submit(loner, challenge)).rejects.toThrow(/row-level security/);
  });

  it("does not let a parent submit", async () => {
    const { parent } = await createHousehold();
    const challenge = await openChallengeId();

    await expect(submit(parent, challenge)).rejects.toThrow(/row-level security/);
  });
});

describe("a teen's own submission", () => {
  it("can be edited and withdrawn by the teen", async () => {
    const { teen } = await createHousehold();
    const [submission] = await submit(teen, await openChallengeId());

    const edited = await db
      .as(teen)
      .execute("update challenge_submissions set work_url = 'https://example.com/v2' where id = $1", [
        submission!.id,
      ]);
    const withdrawn = await db
      .as(teen)
      .execute("delete from challenge_submissions where id = $1", [submission!.id]);

    expect([edited, withdrawn]).toEqual([1, 1]);
  });

  it("does not let the teen change its status", async () => {
    const { teen } = await createHousehold();
    const [submission] = await submit(teen, await openChallengeId());

    await expect(
      db
        .as(teen)
        .execute("update challenge_submissions set status = 'winner' where id = $1", [submission!.id]),
    ).rejects.toThrow(/permission denied/);
  });

  it("cannot be reassigned to another teen", async () => {
    const { teen, sibling } = await createHousehold();
    const [submission] = await submit(teen, await openChallengeId());

    await expect(
      db
        .as(teen)
        .execute("update challenge_submissions set teen_id = $1 where id = $2", [
          sibling,
          submission!.id,
        ]),
    ).rejects.toThrow(/permission denied/);
  });

  it("is invisible to and untouchable by a sibling", async () => {
    const { teen, sibling } = await createHousehold();
    const [submission] = await submit(teen, await openChallengeId());

    const seen = await db.as(sibling).query("select id from challenge_submissions");
    const deleted = await db
      .as(sibling)
      .execute("delete from challenge_submissions where id = $1", [submission!.id]);

    expect(seen).toEqual([]);
    expect(deleted).toBe(0);
  });
});

describe("what a parent sees", () => {
  it("reads the submissions of teens in the family, read-only", async () => {
    const { parent, teen, sibling } = await createHousehold();
    const challenge = await openChallengeId();
    const [mine] = await submit(teen, challenge);
    await submit(sibling, challenge);

    const seen = await db
      .as(parent)
      .query<{ teen_id: string }>("select teen_id from challenge_submissions");
    const edited = await db
      .as(parent)
      .execute("update challenge_submissions set work_url = 'https://x.test' where id = $1", [
        mine!.id,
      ]);
    const deleted = await db
      .as(parent)
      .execute("delete from challenge_submissions where id = $1", [mine!.id]);

    expect(seen.map((row) => row.teen_id).sort()).toEqual([teen, sibling].sort());
    expect([edited, deleted]).toEqual([0, 0]);
  });

  it("sees nothing from another family", async () => {
    const { teen } = await createHousehold();
    await submit(teen, await openChallengeId());
    const other = await createHousehold();

    const seen = await db.as(other.parent).query("select id from challenge_submissions");

    expect(seen).toEqual([]);
  });
});
