export type TaskSummary = {
  total: number;
  done: number;
  /** Whole number from 0 to 100; 0 when there are no tasks. */
  percent: number;
};

export const summarizeTasks = (tasks: readonly { isDone: boolean }[]): TaskSummary => {
  const total = tasks.length;
  const done = tasks.filter((task) => task.isDone).length;
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
};
