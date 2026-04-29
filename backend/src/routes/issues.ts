import { randomUUID } from "node:crypto";

import { Elysia } from "elysia";

import { createJwtPlugin, requireUser } from "../auth.js";
import { query } from "../database.js";
import { messages } from "../messages.js";
import { routeDocs } from "../openapi.js";
import { getDashboardPayload } from "../services/dashboard.js";

export const issueRoutes = new Elysia().use(createJwtPlugin()).post(
  "/issues",
  async (context) => {
    const user = await requireUser(context);

    if (!user) {
      return context.status(401, { message: messages.unauthorized });
    }

    await query(
      `
          INSERT INTO issues (id, user_id, title, recent_problem, next_step_analysis, solution)
          VALUES ($1, $2, $3, $4, $5, $6);
        `,
      [
        randomUUID(),
        user.id,
        context.body.title.trim(),
        context.body.recentProblem.trim(),
        context.body.nextStepAnalysis.trim(),
        context.body.solution.trim(),
      ],
    );

    return getDashboardPayload(user);
  },
  routeDocs.createIssue,
);
