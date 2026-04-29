import type { SafeUser } from "../auth.js";
import { query } from "../database.js";
import { toIsoString, toTodayKey } from "../utils/date.js";

type CheckInRow = {
  id: string;
  note: string | null;
  check_in_date: string;
  created_at: string;
};

type IssueRow = {
  id: string;
  title: string;
  recent_problem: string;
  next_step_analysis: string;
  solution: string;
  created_at: string;
};

export async function getDashboardPayload(user: SafeUser) {
  const today = toTodayKey();

  const [todayCheckInResult, recentCheckInsResult, issuesResult] =
    await Promise.all([
      query<CheckInRow>(
        `
        SELECT id, note, check_in_date, created_at
        FROM check_ins
        WHERE user_id = $1 AND check_in_date = $2
        LIMIT 1;
      `,
        [user.id, today],
      ),
      query<CheckInRow>(
        `
        SELECT id, note, check_in_date, created_at
        FROM check_ins
        WHERE user_id = $1
        ORDER BY check_in_date DESC
        LIMIT 7;
      `,
        [user.id],
      ),
      query<IssueRow>(
        `
        SELECT id, title, recent_problem, next_step_analysis, solution, created_at
        FROM issues
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT 10;
      `,
        [user.id],
      ),
    ]);

  return {
    profile: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: toIsoString(user.created_at),
    },
    todayCheckIn: todayCheckInResult.rows[0]
      ? {
          id: todayCheckInResult.rows[0].id,
          note: todayCheckInResult.rows[0].note,
          date: todayCheckInResult.rows[0].check_in_date,
          createdAt: toIsoString(todayCheckInResult.rows[0].created_at),
        }
      : null,
    recentCheckIns: recentCheckInsResult.rows.map((item) => ({
      id: item.id,
      note: item.note,
      date: item.check_in_date,
      createdAt: toIsoString(item.created_at),
    })),
    issues: issuesResult.rows.map((item) => ({
      id: item.id,
      title: item.title,
      recentProblem: item.recent_problem,
      nextStepAnalysis: item.next_step_analysis,
      solution: item.solution,
      createdAt: toIsoString(item.created_at),
    })),
  };
}
