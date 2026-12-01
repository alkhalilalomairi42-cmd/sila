import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "./harness";

let db: TestDatabase;

beforeAll(async () => {
  db = await createTestDatabase();
});

afterAll(async () => {
  await db.close();
});

type Answer = { choice: number; is_correct: boolean; correct_choice: number; explanation?: string };
type Practice = {
  status: "ready" | "needs_age_band" | "no_content";
  points_per_correct_answer: number;
  reading: { passage: string; question: string; options: string[]; answer: Answer | null };
  math: { question: string; options: string[]; answer: Answer | null };
};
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
    await db.as(member).execute("update profiles set age_band = '15-16' where id = $1", [member]);
  }
  return { parent, teen, sibling };
};

const getPractice = async (teenId: string): Promise<Practice> => {
  const [row] = await db
    .as(teenId)
    .query<{ practice: Practice }>("select public.get_daily_practice() as practice");
  if (!row) throw new Error("No practice returned");
  return row.practice;
};

const answer = async (teenId: string, kind: "reading" | "math", choice: number) => {
  const [row] = await db
    .as(teenId)
    .query<{ correct: boolean }>("select public.answer_daily_practice($1, $2) as correct", [
      kind,
      choice,
    ]);
  return row?.correct;
};

/** Looks up the right answers the way only the database owner can. */
const correctChoices = async (practice: Practice) => {
  const [set] = await db.admin.query<{ reading_answer: number; math_answer: number }>(
    "select reading_answer, math_answer from practice_sets where reading_question = $1",
    [practice.reading.question],
  );
  if (!set) throw new Error("Practice set not found");
  return { reading: set.reading_answer, math: set.math_answer };
};

const wrongChoice = (correct: number): number => (correct + 1) % 3;

const pointsOf = async (viewerId: string, teenId: string): Promise<number> => {
  const rows = await db
    .as(viewerId)
    .query<{ teen_id: string; total: number }>("select * from public.points_totals()");
  return rows.find((row) => row.teen_id === teenId)?.total ?? 0;
};

describe("starter content", () => {
  it("has five sets for every age band", async () => {
    const rows = await db.admin.query(
      "select age_band, count(*)::int as sets from practice_sets group by age_band order by age_band",
    );

    expect(rows).toEqual([
      { age_band: "13-14", sets: 5 },
      { age_band: "15-16", sets: 5 },
      { age_band: "17-19", sets: 5 },
    ]);
  });
});

describe("age band", () => {
  it("is asked for before any practice is shown", async () => {
    const parent = await db.createUser("parent", "أبو سعيد");
    await db.as(parent).query("select public.create_family('بيت سعيد')");
    const [invite] = await db
      .as(parent)
      .query<{ code: string }>("select public.get_family_invite_code() as code");
    const teen = await db.createUser("teen", "سعيد");
    await db.as(teen).query("select public.join_family($1)", [invite?.code]);

    expect((await getPractice(teen)).status).toBe("needs_age_band");
    await expect(answer(teen, "math", 0)).rejects.toThrow(/masar:age_band_required/);
  });

  it("cannot be set on a parent", async () => {
    const { parent } = await createHousehold();

    await expect(
      db.as(parent).execute("update profiles set age_band = '17-19' where id = $1", [parent]),
    ).rejects.toThrow(/check constraint/);
  });
});

describe("who can practise", () => {
  it("refuses parents", async () => {
    const { parent } = await createHousehold();

    await expect(getPractice(parent)).rejects.toThrow(/masar:teens_only/);
    await expect(answer(parent, "math", 0)).rejects.toThrow(/masar:teens_only/);
  });

  it("refuses a teen who has not joined a family", async () => {
    const loner = await db.createUser("teen", "وحيد");

    await expect(getPractice(loner)).rejects.toThrow(/masar:teens_only/);
  });

  it("refuses visitors who are not signed in", async () => {
    await expect(db.asAnon().query("select public.get_daily_practice()")).rejects.toThrow(
      /permission denied/,
    );
    await expect(
      db.asAnon().query("select public.answer_daily_practice('math', 0)"),
    ).rejects.toThrow(/permission denied/);
    await expect(db.asAnon().query("select * from public.points_totals()")).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe("keeping the answers secret", () => {
  it("does not let any signed-in user read the practice sets", async () => {
    const { teen, parent } = await createHousehold();

    for (const user of [teen, parent]) {
      await expect(db.as(user).query("select * from practice_sets")).rejects.toThrow(
        /permission denied/,
      );
    }
  });

  it("sends no answer, correct option or explanation before the teen answers", async () => {
    const { teen } = await createHousehold();

    const practice = await getPractice(teen);

    expect(practice.status).toBe("ready");
    expect(practice.reading.options).toHaveLength(3);
    expect(practice.math.options).toHaveLength(3);
    expect(practice.reading.answer).toBeNull();
    expect(practice.math.answer).toBeNull();
    expect(JSON.stringify(practice)).not.toMatch(/correct_choice|explanation/);
  });

  it("reveals the correct option of a question only once it is answered", async () => {
    const { teen } = await createHousehold();
    const correct = await correctChoices(await getPractice(teen));

    await answer(teen, "math", wrongChoice(correct.math));
    const practice = await getPractice(teen);

    expect(practice.math.answer).toMatchObject({
      choice: wrongChoice(correct.math),
      is_correct: false,
      correct_choice: correct.math,
    });
    expect(practice.math.answer?.explanation).toBeTruthy();
    expect(practice.reading.answer).toBeNull();
  });
});

describe("answering and earning points", () => {
  it("awards points for a correct answer", async () => {
    const { teen } = await createHousehold();
    const practice = await getPractice(teen);
    const correct = await correctChoices(practice);

    expect(await answer(teen, "reading", correct.reading)).toBe(true);
    expect(await pointsOf(teen, teen)).toBe(practice.points_per_correct_answer);
  });

  it("awards nothing for a wrong answer", async () => {
    const { teen } = await createHousehold();
    const correct = await correctChoices(await getPractice(teen));

    expect(await answer(teen, "reading", wrongChoice(correct.reading))).toBe(false);
    expect(await pointsOf(teen, teen)).toBe(0);
  });

  it("accepts one answer per question per day, so points cannot be farmed", async () => {
    const { teen } = await createHousehold();
    const practice = await getPractice(teen);
    const correct = await correctChoices(practice);
    await answer(teen, "math", wrongChoice(correct.math));

    await expect(answer(teen, "math", correct.math)).rejects.toThrow(/masar:already_answered/);
    expect(await pointsOf(teen, teen)).toBe(0);
  });

  it("adds up both questions of the day", async () => {
    const { teen } = await createHousehold();
    const practice = await getPractice(teen);
    const correct = await correctChoices(practice);

    await answer(teen, "reading", correct.reading);
    await answer(teen, "math", correct.math);

    expect(await pointsOf(teen, teen)).toBe(2 * practice.points_per_correct_answer);
  });

  it.each([-1, 3, 99])("rejects option %i, which does not exist", async (choice) => {
    const { teen } = await createHousehold();

    await expect(answer(teen, "math", choice)).rejects.toThrow(/masar:invalid_choice/);
  });

  it("keeps today's set when the teen changes age band after starting", async () => {
    const { teen } = await createHousehold();
    const before = await getPractice(teen);
    const correct = await correctChoices(before);
    await answer(teen, "reading", correct.reading);

    await db.as(teen).execute("update profiles set age_band = '13-14' where id = $1", [teen]);
    const after = await getPractice(teen);

    expect(after.math.question).toBe(before.math.question);
    expect(await answer(teen, "math", correct.math)).toBe(true);
  });
});

describe("forging answers and points", () => {
  it("does not let a teen write points or answers directly", async () => {
    const { teen } = await createHousehold();

    await expect(
      db.as(teen).execute(
        `insert into point_events (teen_id, source, amount, reason, earned_on)
         values ($1, 'learning', 1000, 'gift', current_date)`,
        [teen],
      ),
    ).rejects.toThrow(/permission denied/);
    await expect(db.as(teen).execute("update point_events set amount = 1000")).rejects.toThrow(
      /permission denied/,
    );
    await expect(db.as(teen).execute("delete from practice_answers")).rejects.toThrow(
      /permission denied/,
    );
  });

  it("does not let a parent write points either", async () => {
    const { parent, teen } = await createHousehold();

    await expect(
      db.as(parent).execute(
        `insert into point_events (teen_id, source, amount, reason, earned_on)
         values ($1, 'achievement', 50, 'gift', current_date)`,
        [teen],
      ),
    ).rejects.toThrow(/permission denied/);
  });
});

describe("who can see a teen's practice and points", () => {
  it("shows them to the teen and the parents, and to no one else", async () => {
    const { parent, teen, sibling } = await createHousehold();
    const practice = await getPractice(teen);
    const correct = await correctChoices(practice);
    await answer(teen, "reading", correct.reading);
    const other = await createHousehold();

    const seenBy = async (viewer: string) =>
      (await db.as(viewer).query("select kind from practice_answers where teen_id = $1", [teen]))
        .length;

    expect(await seenBy(teen)).toBe(1);
    expect(await seenBy(parent)).toBe(1);
    expect(await seenBy(sibling)).toBe(0);
    expect(await seenBy(other.parent)).toBe(0);

    expect(await pointsOf(parent, teen)).toBe(practice.points_per_correct_answer);
    expect(await pointsOf(sibling, teen)).toBe(0);
    expect(await pointsOf(other.parent, teen)).toBe(0);
  });
});
