import { Elysia } from "elysia";

import { databaseMode } from "../database.js";
import { routeDocs } from "../openapi.js";

export const systemRoutes = new Elysia().get(
  "/health",
  () => ({
    status: "ok",
    databaseMode,
    timestamp: new Date().toISOString(),
  }),
  routeDocs.health,
);
