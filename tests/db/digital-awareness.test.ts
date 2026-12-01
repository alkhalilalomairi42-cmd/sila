import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "./harness";

let db: TestDatabase;

beforeAll(async () => {
  db = await createTestDatabase();
});

afterAll(async () => {
  await db.close();
});

type Lesson = { id: string; answer: number };

const createTeen = async (name: string, band: string | null) => {
  const parent = await db.createUser("parent", `والد ${name}`);
  await db.as(parent).query("select public.create_family($1)", [`بيت ${name}`]);
  const [invite] = await db
    .as(parent)
    .query<{ code: string }>("select public.get_family_invite_code() as code");
  const teen = await db.createUser("teen", name);
  await db.as(teen).query("select public.join_family($1)", [invite?.code]);
  if (band) await db.admin.query("update profiles set age_band = $1 where id = $2", [band, teen]);
  return { parent, teen };
};

const bandLessons = async (band: string): Promise<Lesson[]> =>
  db.admin.query<Lesson>(
    "select id, answer from digital_lessons where age_band = $1 order by position",
    [band],
  );

const complete = async (teen: string, lessonId: string, choice: number) => {
  const [row] = await db
    .as(teen)
    .query<{ right: boolean }>("select public.complete_awareness_lesson($1, $2) as right", [
      lessonId,
      choice,
    ]);
  return row?.right;
};

const awarenessPoints = async (teen: string): Promise<number> => {
  const [row] = await db.admin.query<{ total: number | null }>(
    "select sum(amount)::int as total from point_events where teen_id = $1 and reason like 'awareness:%'",
    [teen],
  );
  return row?.total ?? 0;
};

describe("digital-awareness lessons", () => {
  it("returns the lessons for the teen's band only", async () => {
    const { teen } = await createTeen("فهد", "15-16");
    const [row] = await db
      .as(teen)
      .query<{ n: number; status: string }>(
        "select (public.get_awareness_lessons()->>'status') as status, jsonb_array_length(public.get_awareness_lessons()->'lessons') as n",
      );
    expect(row?.status).toBe("ready");
    expect(row?.n).toBe(3);
  });

  it("returns the values-track lessons separately", async () => {
    const { teen } = await createTeen("وضحة", "15-16");
    const [row] = await db
      .as(teen)
      .query<{ status: string; n: number }>(
        "select (public.get_values_lessons()->>'status') as status, jsonb_array_length(public.get_values_lessons()->'lessons') as n",
      );
    expect(row?.status).toBe("ready");
    expect(row?.n).toBe(3);
  });

  it("asks for an age band when none is set", async () => {
    const { teen } = await createTeen("سعيد", null);
    const [row] = await db
      .as(teen)
      .query<{ status: string }>("select public.get_awareness_lessons()->>'status' as status");
    expect(row?.status).toBe("needs_age_band");
  });

  it("refuses a parent and a visitor", async () => {
    const { parent } = await createTeen("نورة", "13-14");
    await expect(
      db.as(parent).query("select public.get_awareness_lessons()"),
    ).rejects.toThrow(/teens_only/);
    await expect(
      db.asAnon().query("select public.get_awareness_lessons()"),
    ).rejects.toThrow();
  });

  it("awards points for a correct answer, once", async () => {
    const { teen } = await createTeen("ريان", "13-14");
    const lessons = await bandLessons("13-14");
    const lesson = lessons[0]!;

    expect(await complete(teen, lesson.id, lesson.answer)).toBe(true);
    expect(await awarenessPoints(teen)).toBe(10);

    // A second attempt on the same lesson is refused.
    await expect(complete(teen, lesson.id, lesson.answer)).rejects.toThrow(/already_done/);
    expect(await awarenessPoints(teen)).toBe(10);
  });

  it("records a wrong answer without awarding points", async () => {
    const { teen } = await createTeen("ليان", "13-14");
    const lessons = await bandLessons("13-14");
    const lesson = lessons[0]!;
    const wrong = (lesson.answer + 1) % 3;

    expect(await complete(teen, lesson.id, wrong)).toBe(false);
    expect(await awarenessPoints(teen)).toBe(0);
  });

  it("refuses a lesson from another age band", async () => {
    const { teen } = await createTeen("هيا", "13-14");
    const otherBand = await bandLessons("17-19");
    await expect(complete(teen, otherBand[0]!.id, otherBand[0]!.answer)).rejects.toThrow(
      /wrong_band/,
    );
  });

  it("keeps one teen's completions unreadable to a sibling", async () => {
    const { parent, teen } = await createTeen("مازن", "15-16");
    const [invite] = await db
      .as(parent)
      .query<{ code: string }>("select public.get_family_invite_code() as code");
    const sibling = await db.createUser("teen", "منى");
    await db.as(sibling).query("select public.join_family($1)", [invite?.code]);

    const lessons = await bandLessons("15-16");
    await complete(teen, lessons[0]!.id, lessons[0]!.answer);

    const seenBySibling = await db
      .as(sibling)
      .query("select 1 from digital_lesson_completions where teen_id = $1", [teen]);
    expect(seenBySibling).toHaveLength(0);

    const seenByParent = await db
      .as(parent)
      .query("select 1 from digital_lesson_completions where teen_id = $1", [teen]);
    expect(seenByParent).toHaveLength(1);
  });
});
