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
  const parent = await db.createUser("parent", "أم سالم");
  await db.as(parent).query("select public.create_family('بيت سالم')");
  const [invite] = await db
    .as(parent)
    .query<{ code: string }>("select public.get_family_invite_code() as code");
  const teen = await db.createUser("teen", "سالم");
  const sibling = await db.createUser("teen", "ريم");
  for (const member of [teen, sibling]) {
    await db.as(member).query("select public.join_family($1)", [invite?.code]);
  }
  return { parent, teen, sibling };
};

const conversationId = async (userId: string): Promise<string> => {
  const [row] = await db
    .as(userId)
    .query<{ id: string }>("select public.companion_conversation() as id");
  if (!row) throw new Error("No conversation id");
  return row.id;
};

const say = (userId: string, convId: string, author: "user" | "assistant", content: string) =>
  db
    .as(userId)
    .execute(
      "insert into agent_messages (conversation_id, author, content) values ($1, $2, $3)",
      [convId, author, content],
    );

const readMessages = (viewerId: string, convId: string) =>
  db
    .as(viewerId)
    .query<{ content: string }>(
      "select content from agent_messages where conversation_id = $1 order by created_at",
      [convId],
    );

describe("companion conversations", () => {
  it("gives a member one conversation, created once and reused", async () => {
    const { teen } = await createHousehold();
    const first = await conversationId(teen);
    const second = await conversationId(teen);
    expect(second).toBe(first);

    const [count] = await db.admin.query<{ n: number }>(
      "select count(*)::int as n from agent_conversations where owner_id = $1",
      [teen],
    );
    expect(count?.n).toBe(1);
  });

  it("refuses a visitor who is not signed in", async () => {
    await expect(
      db.asAnon().query("select public.companion_conversation()"),
    ).rejects.toThrow();
  });

  it("refuses a user who has not joined a family", async () => {
    const stranger = await db.createUser("teen", "غريب");
    await expect(
      db.as(stranger).query("select public.companion_conversation()"),
    ).rejects.toThrow(/members_only/);
  });

  it("lets a member write and read back their own messages", async () => {
    const { teen } = await createHousehold();
    const convo = await conversationId(teen);
    await say(teen, convo, "user", "مرحباً يا رفيق");
    await say(teen, convo, "assistant", "أهلاً بك، كيف أساعدك؟");

    const messages = await readMessages(teen, convo);
    expect(messages.map((m) => m.content)).toEqual(["مرحباً يا رفيق", "أهلاً بك، كيف أساعدك؟"]);
  });

  it("keeps a teen's conversation private even from their own parent", async () => {
    const { parent, teen } = await createHousehold();
    const convo = await conversationId(teen);
    await say(teen, convo, "user", "سرّي بيني وبين الرفيق");

    // The whole point of the companion: the parent cannot read it.
    const asParent = await readMessages(parent, convo);
    expect(asParent).toHaveLength(0);

    const parentSeesConversation = await db
      .as(parent)
      .query("select 1 from agent_conversations where id = $1", [convo]);
    expect(parentSeesConversation).toHaveLength(0);
  });

  it("keeps one teen's conversation private from a sibling", async () => {
    const { teen, sibling } = await createHousehold();
    const convo = await conversationId(teen);
    await say(teen, convo, "user", "خاص بي");

    const asSibling = await readMessages(sibling, convo);
    expect(asSibling).toHaveLength(0);
  });

  it("stops a member appending to someone else's conversation", async () => {
    const { teen, sibling } = await createHousehold();
    const convo = await conversationId(teen);
    await expect(say(sibling, convo, "user", "أتسلّل")).rejects.toThrow();
  });
});
