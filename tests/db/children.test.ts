import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "./harness";

let db: TestDatabase;

beforeAll(async () => {
  db = await createTestDatabase();
});

afterAll(async () => {
  await db.close();
});

type Family = { parent: string; teen: string; familyId: string };

const createFamily = async (name: string): Promise<Family> => {
  const parent = await db.createUser("parent", `والد ${name}`);
  await db.as(parent).query("select public.create_family($1)", [`بيت ${name}`]);
  const [invite] = await db
    .as(parent)
    .query<{ code: string }>("select public.get_family_invite_code() as code");
  const teen = await db.createUser("teen", `ابن ${name}`);
  await db.as(teen).query("select public.join_family($1)", [invite?.code]);
  const [row] = await db.admin.query<{ family_id: string }>(
    "select family_id from profiles where id = $1",
    [parent],
  );
  return { parent, teen, familyId: row!.family_id };
};

const addChild = (actor: string, name: string, band: string) =>
  db.as(actor).query<{ id: string }>("select public.add_child($1, $2) as id", [name, band]);

describe("parent-managed child profiles", () => {
  it("lets a parent add a child to their own family", async () => {
    const { parent, familyId } = await createFamily("أ");
    const [row] = await addChild(parent, "ريم", "7-9");
    expect(row?.id).toBeTruthy();

    const [child] = await db.admin.query<{ family_id: string; age_band: string }>(
      "select family_id, age_band from children where id = $1",
      [row?.id],
    );
    expect(child).toEqual({ family_id: familyId, age_band: "7-9" });
  });

  it("refuses a teen and a visitor", async () => {
    const { teen } = await createFamily("ب");
    await expect(addChild(teen, "x", "7-9")).rejects.toThrow(/parents_only/);
    await expect(
      db.asAnon().query("select public.add_child('x', '7-9')"),
    ).rejects.toThrow();
  });

  it("updates and removes a parent's own child", async () => {
    const { parent } = await createFamily("ج");
    const [row] = await addChild(parent, "سالم", "7-9");
    const id = row!.id;

    await db
      .as(parent)
      .query("select public.update_child($1, 'سالم الكبير', '10-12', 30, 45)", [id]);
    const [updated] = await db.admin.query<{
      display_name: string;
      age_band: string;
      weekday_minutes: number;
    }>("select display_name, age_band, weekday_minutes from children where id = $1", [id]);
    expect(updated).toEqual({
      display_name: "سالم الكبير",
      age_band: "10-12",
      weekday_minutes: 30,
    });

    await db.as(parent).query("select public.remove_child($1)", [id]);
    const after = await db.admin.query("select 1 from children where id = $1", [id]);
    expect(after).toHaveLength(0);
  });

  it("stops a parent touching another family's child", async () => {
    const { parent } = await createFamily("د");
    const [row] = await addChild(parent, "طفل", "7-9");
    const other = await createFamily("هـ");

    await expect(
      db.as(other.parent).query("select public.update_child($1, 'ن', '7-9', 10, 10)", [row?.id]),
    ).rejects.toThrow(/not_your_child/);
    await expect(
      db.as(other.parent).query("select public.remove_child($1)", [row?.id]),
    ).rejects.toThrow(/not_your_child/);
  });

  it("rejects an empty name and out-of-range minutes", async () => {
    const { parent } = await createFamily("و");
    const [row] = await addChild(parent, "منى", "7-9");
    await expect(addChild(parent, "   ", "10-12")).rejects.toThrow(/invalid_name/);
    await expect(
      db.as(parent).query("select public.update_child($1, 'منى', '7-9', 5000, 10)", [row?.id]),
    ).rejects.toThrow(/invalid_limit/);
  });

  it("keeps children readable to family parents only, not teens or other families", async () => {
    const { parent, teen, familyId } = await createFamily("ز");
    await addChild(parent, "ليان", "7-9");

    const asParent = await db
      .as(parent)
      .query("select 1 from children where family_id = $1", [familyId]);
    expect(asParent).toHaveLength(1);

    const asTeen = await db
      .as(teen)
      .query("select 1 from children where family_id = $1", [familyId]);
    expect(asTeen).toHaveLength(0);

    const other = await createFamily("ح");
    const asOtherParent = await db
      .as(other.parent)
      .query("select 1 from children where family_id = $1", [familyId]);
    expect(asOtherParent).toHaveLength(0);
  });
});
