import { Elysia } from "elysia";

import { createJwtPlugin, requireUser } from "../auth.js";
import { messages } from "../messages.js";
import { routeDocs } from "../openapi.js";
import { getDashboardPayload } from "../services/dashboard.js";

export const dashboardRoutes = new Elysia().use(createJwtPlugin()).get(
  "/dashboard",
  async (context) => {
    const user = await requireUser(context);

    if (!user) {
      return context.status(401, { message: messages.unauthorized });
    }

    return getDashboardPayload(user);
  },
  routeDocs.dashboard,
);
