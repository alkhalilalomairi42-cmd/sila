import { describe, expect, it } from "vitest";
import { answerSchema, dailyPracticeSchema } from "./schemas";

describe("answerSchema", () => {
  it("turns the submitted option into a number", () => {
    expect(answerSchema.parse({ kind: "math", choice: "2" })).toEqual({ kind: "math", choice: 2 });
  });

  it.each(["", "3", "-1", "1.5", "x"])("rejects the choice %j", (choice) => {
    expect(answerSchema.safeParse({ kind: "math", choice }).success).toBe(false);
  });

  it("rejects an unknown kind of question", () => {
    expect(answerSchema.safeParse({ kind: "science", choice: "0" }).success).toBe(false);
  });
});

describe("dailyPracticeSchema", () => {
  it("rejects a payload whose question has the wrong number of options", () => {
    const question = { question: "?", options: ["a", "b"], answer: null };
    const payload = {
      status: "ready",
      age_band: "15-16",
      points_per_correct_answer: 5,
      reading: question,
      math: question,
    };

    expect(dailyPracticeSchema.safeParse(payload).success).toBe(false);
  });
});
