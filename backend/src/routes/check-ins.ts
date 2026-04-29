import { randomUUID } from "node:crypto";

import { Elysia } from "elysia";

import { createJwtPlugin, requireUser } from "../auth.js";
import { query } from "../database.js";
import { messages } from "../messages.js";
import { routeDocs } from "../openapi.js";
import { getDashboardPayload } from "../services/dashboard.js";
import { toTodayKey } from "../utils/date.js";

export const checkInRoutes = new Elysia().use(createJwtPlugin()).post(
  "/check-ins",
  async (context) => {
    const user = await requireUser(context);

    if (!user) {
      return context.status(401, { message: messages.unauthorized });
    }

    const today = toTodayKey();
    const existing = await query<{ id: string }>(
      `
          SELECT id
          FROM check_ins
          WHERE user_id = $1 AND check_in_date = $2
          LIMIT 1;
        `,
      [user.id, today],
    );

    if (existing.rows[0]) {
      return context.status(409, { message: messages.alreadyCheckedIn });
    }

    await query(
      `
          INSERT INTO check_ins (id, user_id, check_in_date, note)
          VALUES ($1, $2, $3, $4);
        `,
      [randomUUID(), user.id, today, context.body.note?.trim() || null],
    );

    return getDashboardPayload(user);
  },
  routeDocs.createCheckIn,
);
