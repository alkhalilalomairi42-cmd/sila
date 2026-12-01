import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDatabase, type TestDatabase } from "./harness";

let db: TestDatabase;

beforeAll(async () => {
  db = await createTestDatabase();
});

afterAll(async () => {
  await db.close();
});

const createFamily = async (parentId: string, name = "بيت العميري") => {
  const [row] = await db
    .as(parentId)
    .query<{ id: string }>("select public.create_family($1) as id", [name]);
  const [invite] = await db
    .as(parentId)
    .query<{ code: string }>("select public.get_family_invite_code() as code");
  if (!row || !invite) throw new Error("Family was not created");
  return { familyId: row.id, code: invite.code };
};

const join = async (userId: string, code: string) => {
  const [row] = await db
    .as(userId)
    .query<{ result: string }>("select public.join_family($1) as result", [code]);
  return row?.result;
};

describe("sign-up", () => {
  it("creates a profile from the sign-up metadata", async () => {
    const teen = await db.createUser("teen", "  أحمد  ");

    const [profile] = await db.as(teen).query("select role, display_name, family_id from profiles");

    expect(profile).toEqual({ role: "teen", display_name: "أحمد", family_id: null });
  });

  it("rejects a sign-up with an unknown role", async () => {
    await expect(
      db.admin.execute("insert into auth.users (raw_user_meta_data) values ($1)", [
        { role: "admin", display_name: "x" },
      ]),
    ).rejects.toThrow(/masar:invalid_role/);
  });

  it("rejects a sign-up without a name", async () => {
    await expect(
      db.admin.execute("insert into auth.users (raw_user_meta_data) values ($1)", [
        { role: "teen", display_name: "   " },
      ]),
    ).rejects.toThrow(/check constraint/);
  });
});

describe("visitors who are not signed in", () => {
  it.each(["profiles", "families", "family_invites"])("cannot read %s", async (table) => {
    await expect(db.asAnon().query(`select * from public.${table}`)).rejects.toThrow(
      /permission denied/,
    );
  });

  it("cannot call the family functions", async () => {
    await expect(db.asAnon().query("select public.join_family('ABCDEFGHJK')")).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe("profiles", () => {
  it("lets a user change their own display name", async () => {
    const teen = await db.createUser("teen", "سالم");

    const updated = await db
      .as(teen)
      .execute("update profiles set display_name = 'سالم بن أحمد' where id = $1", [teen]);

    expect(updated).toBe(1);
  });

  it("does not let a user change their own role", async () => {
    const teen = await db.createUser("teen", "سالم");

    await expect(
      db.as(teen).execute("update profiles set role = 'parent' where id = $1", [teen]),
    ).rejects.toThrow(/permission denied/);
  });

  it("does not let a user put themselves into a family directly", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    const { familyId } = await createFamily(parent);
    const outsider = await db.createUser("parent", "غريب");

    await expect(
      db.as(outsider).execute("update profiles set family_id = $1 where id = $2", [
        familyId,
        outsider,
      ]),
    ).rejects.toThrow(/permission denied/);
  });

  it("does not let a user rename someone else", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    const { code } = await createFamily(parent);
    const teen = await db.createUser("teen", "خالد");
    await join(teen, code);

    const updated = await db
      .as(teen)
      .execute("update profiles set display_name = 'x' where id = $1", [parent]);

    expect(updated).toBe(0);
  });

  it("does not let a user create or delete profiles", async () => {
    const teen = await db.createUser("teen", "سالم");

    await expect(
      db.as(teen).execute("insert into profiles (id, role, display_name) values ($1, 'parent', 'x')", [
        teen,
      ]),
    ).rejects.toThrow(/permission denied/);
    await expect(db.as(teen).execute("delete from profiles where id = $1", [teen])).rejects.toThrow(
      /permission denied/,
    );
  });
});

describe("creating a family", () => {
  it("lets a parent create a family and become its first member", async () => {
    const parent = await db.createUser("parent", "أم مريم");

    const { familyId, code } = await createFamily(parent, "  بيت مريم  ");

    const [family] = await db.as(parent).query("select id, name from families");
    const [profile] = await db.as(parent).query("select family_id from profiles where id = $1", [
      parent,
    ]);
    expect(family).toEqual({ id: familyId, name: "بيت مريم" });
    expect(profile).toEqual({ family_id: familyId });
    expect(code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{10}$/);
  });

  it("does not let a teen create a family", async () => {
    const teen = await db.createUser("teen", "سالم");

    await expect(db.as(teen).query("select public.create_family('x')")).rejects.toThrow(
      /masar:parents_only/,
    );
  });

  it("does not let a parent create a second family", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    await createFamily(parent);

    await expect(db.as(parent).query("select public.create_family('x')")).rejects.toThrow(
      /masar:already_in_family/,
    );
  });

  it("does not let anyone write families directly", async () => {
    const parent = await db.createUser("parent", "أبو خالد");

    await expect(
      db.as(parent).execute("insert into families (name) values ('x')"),
    ).rejects.toThrow(/permission denied/);
  });
});

describe("invite codes", () => {
  it("cannot be read from the table by any signed-in user", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    await createFamily(parent);

    await expect(db.as(parent).query("select * from family_invites")).rejects.toThrow(
      /permission denied/,
    );
  });

  it("are not shown to teens, even inside the family", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    const { code } = await createFamily(parent);
    const teen = await db.createUser("teen", "خالد");
    await join(teen, code);

    await expect(db.as(teen).query("select public.get_family_invite_code()")).rejects.toThrow(
      /masar:parents_only/,
    );
  });

  it("stop working once rotated", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    const { code: oldCode } = await createFamily(parent);
    const [rotated] = await db
      .as(parent)
      .query<{ code: string }>("select public.rotate_family_invite_code() as code");
    const teen = await db.createUser("teen", "خالد");

    expect(rotated?.code).not.toBe(oldCode);
    expect(await join(teen, oldCode)).toBe("invalid_code");
    expect(await join(teen, rotated?.code ?? "")).toBe("joined");
  });
});

describe("joining a family", () => {
  it("accepts the code however it is typed", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    const { familyId, code } = await createFamily(parent);
    const teen = await db.createUser("teen", "خالد");
    const typed = ` ${code.slice(0, 5).toLowerCase()}-${code.slice(5).toLowerCase()} `;

    expect(await join(teen, typed)).toBe("joined");

    const [profile] = await db.as(teen).query("select family_id from profiles where id = $1", [teen]);
    expect(profile).toEqual({ family_id: familyId });
  });

  it("lets a second parent join", async () => {
    const father = await db.createUser("parent", "أبو خالد");
    const { code } = await createFamily(father);
    const mother = await db.createUser("parent", "أم خالد");

    expect(await join(mother, code)).toBe("joined");
  });

  it("refuses a wrong code", async () => {
    const teen = await db.createUser("teen", "خالد");

    expect(await join(teen, "AAAAAAAAAA")).toBe("invalid_code");
  });

  it("locks out a user after five wrong codes, even for the right one", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    const { code } = await createFamily(parent);
    const guesser = await db.createUser("teen", "مخمّن");

    for (let attempt = 0; attempt < 5; attempt += 1) {
      expect(await join(guesser, "AAAAAAAAAA")).toBe("invalid_code");
    }

    expect(await join(guesser, code)).toBe("too_many_attempts");
  });

  it("lets the user try again once the lockout window has passed", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    const { code } = await createFamily(parent);
    const teen = await db.createUser("teen", "خالد");
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await join(teen, "AAAAAAAAAA");
    }

    await db.admin.execute(
      "update private.invite_attempts set attempted_at = now() - interval '16 minutes' where user_id = $1",
      [teen],
    );

    expect(await join(teen, code)).toBe("joined");
  });

  it("does not let a member join a second family", async () => {
    const firstParent = await db.createUser("parent", "أبو خالد");
    const first = await createFamily(firstParent);
    const secondParent = await db.createUser("parent", "أبو سعيد");
    const second = await createFamily(secondParent);
    const teen = await db.createUser("teen", "خالد");
    await join(teen, first.code);

    await expect(join(teen, second.code)).rejects.toThrow(/masar:already_in_family/);
  });
});

describe("who can see a family", () => {
  it("shows members each other and hides them from everyone else", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    const { code } = await createFamily(parent);
    const teen = await db.createUser("teen", "خالد");
    await join(teen, code);
    const outsider = await db.createUser("parent", "غريب");
    await createFamily(outsider, "بيت آخر");

    const seenByTeen = await db.as(teen).query("select display_name from profiles order by 1");
    const seenByOutsider = await db.as(outsider).query("select display_name from profiles");
    const familiesSeenByOutsider = await db.as(outsider).query("select name from families");

    expect(seenByTeen).toEqual([{ display_name: "أبو خالد" }, { display_name: "خالد" }]);
    expect(seenByOutsider).toEqual([{ display_name: "غريب" }]);
    expect(familiesSeenByOutsider).toEqual([{ name: "بيت آخر" }]);
  });

  it("shows a user without a family only themselves", async () => {
    const parent = await db.createUser("parent", "أبو خالد");
    await createFamily(parent);
    const loner = await db.createUser("teen", "وحيد");
    const otherLoner = await db.createUser("teen", "وحيد آخر");

    const seen = await db.as(loner).query("select id from profiles");

    expect(seen).toEqual([{ id: loner }]);
    expect(seen).not.toContainEqual({ id: otherLoner });
  });
});
