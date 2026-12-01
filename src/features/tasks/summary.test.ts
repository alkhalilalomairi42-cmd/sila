import { describe, expect, it } from "vitest";
import { summarizeTasks } from "./summary";

describe("summarizeTasks", () => {
  it("reports zero percent for an empty day instead of dividing by zero", () => {
    expect(summarizeTasks([])).toEqual({ total: 0, done: 0, percent: 0 });
  });

  it("counts done tasks and rounds the percentage", () => {
    const tasks = [{ isDone: true }, { isDone: false }, { isDone: false }];

    expect(summarizeTasks(tasks)).toEqual({ total: 3, done: 1, percent: 33 });
  });

  it("reaches one hundred percent when everything is done", () => {
    expect(summarizeTasks([{ isDone: true }, { isDone: true }]).percent).toBe(100);
  });
});
