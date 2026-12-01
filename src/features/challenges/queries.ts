import "server-only";

import { createClient } from "@/lib/supabase/server";
import { todayInOman } from "@/lib/utils/date";

export type ChallengeStatus = "open" | "closed";

export type Submission = {
  id: string;
  teenId: string;
  workUrl: string;
  note: string | null;
};

export type Challenge = {
  id: string;
  companyName: string;
  companySector: string;
  title: string;
  brief: string;
  rewardLabel: string;
  deadline: string;
  status: ChallengeStatus;
  /** Whole days from today until the deadline; negative once it has passed. */
  daysLeft: number;
  /** Whether this challenge can still be submitted to right now. */
  isOpen: boolean;
  /** The signed-in teen's submission, if any. Always null for a parent. */
  submission: Submission | null;
};

const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

/**
 * Every challenge, newest deadline first among the open ones, with the
 * signed-in teen's submission attached. A teen passes their own id; a
 * parent passes nothing and gets no submissions (they read those per
 * teen on the overview).
 */
export const getChallenges = async (teenId?: string): Promise<Challenge[]> => {
  const supabase = await createClient();
  const today = todayInOman();

  const [challengesResult, submissionsResult] = await Promise.all([
    supabase
      .from("challenges")
      .select("id, company_name, company_sector, title, brief, reward_label, deadline, status")
      .order("status")
      .order("deadline"),
    teenId
      ? supabase.from("challenge_submissions").select("id, teen_id, work_url, note, challenge_id")
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (challengesResult.error) {
    throw new Error(`Could not load the challenges: ${challengesResult.error.message}`);
  }
  if (submissionsResult.error) {
    throw new Error(`Could not load the submissions: ${submissionsResult.error.message}`);
  }

  const submissionByChallenge = new Map(
    submissionsResult.data.map((row) => [
      row.challenge_id,
      { id: row.id, teenId: row.teen_id, workUrl: row.work_url, note: row.note },
    ]),
  );

  return challengesResult.data.map((row) => {
    const daysLeft = daysBetween(today, row.deadline);
    return {
      id: row.id,
      companyName: row.company_name,
      companySector: row.company_sector,
      title: row.title,
      brief: row.brief,
      rewardLabel: row.reward_label,
      deadline: row.deadline,
      status: row.status,
      daysLeft,
      isOpen: row.status === "open" && daysLeft >= 0,
      submission: submissionByChallenge.get(row.id) ?? null,
    };
  });
};

/** How many challenges each teen has submitted to, keyed by teen id. */
export const getSubmissionCounts = async (): Promise<Map<string, number>> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("challenge_submissions").select("teen_id");
  if (error) throw new Error(`Could not load the submissions: ${error.message}`);

  const counts = new Map<string, number>();
  for (const row of data) {
    counts.set(row.teen_id, (counts.get(row.teen_id) ?? 0) + 1);
  }
  return counts;
};
