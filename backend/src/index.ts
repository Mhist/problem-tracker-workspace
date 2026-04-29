import { cors } from "@elysiajs/cors";
import { node } from "@elysiajs/node";
import { Elysia } from "elysia";

import { config } from "./config.js";
import { closeDatabase, databaseMode, initializeDatabase } from "./database.js";
import { messages } from "./messages.js";
import { openApiPlugin } from "./openapi.js";
import {
  authRoutes,
  checkInRoutes,
  dashboardRoutes,
  issueRoutes,
  systemRoutes,
} from "./routes/index.js";

await initializeDatabase();

const app = new Elysia({
  adapter: node(),
  prefix: "/api",
})
  .use(
    cors({
      origin: config.corsOrigins,
      allowedHeaders: ["Content-Type", "Authorization"],
      methods: ["GET", "POST", "OPTIONS"],
    }),
  )
  .use(openApiPlugin)
  .onError(({ code, error, set }) => {
    if (code === "VALIDATION") {
      set.status = 422;
      return {
        message: messages.validationFailed,
        detail: String(error),
      };
    }

    if (code === "NOT_FOUND") {
      set.status = 404;
      return { message: messages.notFound };
    }

    set.status = 500;
    return {
      message: messages.serverError,
      detail: String(error),
    };
  })
  .use(systemRoutes)
  .use(authRoutes)
  .use(dashboardRoutes)
  .use(checkInRoutes)
  .use(issueRoutes)
  .listen({
    port: config.port,
    hostname: config.host,
  });

console.log(
  `Problem tracker backend is running at http://${config.host}:${config.port}/api (database: ${databaseMode})`,
);

const shutdown = async () => {
  await closeDatabase();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

export type App = typeof app;
export { app };
