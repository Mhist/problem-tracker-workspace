import { openapi } from "@elysiajs/openapi";
import { t } from "elysia";

export const schemas = {
  registerBody: t.Object({
    name: t.String({ minLength: 2, maxLength: 40 }),
    email: t.String({ format: "email", maxLength: 160 }),
    password: t.String({ minLength: 8, maxLength: 72 }),
  }),
  loginBody: t.Object({
    email: t.String({ format: "email", maxLength: 160 }),
    password: t.String({ minLength: 8, maxLength: 72 }),
  }),
  checkInBody: t.Object({
    note: t.Optional(t.String({ maxLength: 240 })),
  }),
  issueBody: t.Object({
    title: t.String({ minLength: 2, maxLength: 80 }),
    recentProblem: t.String({ minLength: 10, maxLength: 2000 }),
    nextStepAnalysis: t.String({ minLength: 10, maxLength: 1200 }),
    solution: t.String({ minLength: 10, maxLength: 1200 }),
  }),
  messageResponse: t.Object({
    message: t.String(),
    detail: t.Optional(t.String()),
  }),
};

const userResponse = t.Object({
  id: t.String(),
  name: t.String(),
  email: t.String(),
  createdAt: t.String(),
});

const authResponse = t.Object({
  token: t.String(),
  user: userResponse,
});

const checkInResponse = t.Object({
  id: t.String(),
  note: t.Union([t.String(), t.Null()]),
  date: t.String(),
  createdAt: t.String(),
});

const issueResponse = t.Object({
  id: t.String(),
  title: t.String(),
  recentProblem: t.String(),
  nextStepAnalysis: t.String(),
  solution: t.String(),
  createdAt: t.String(),
});

const dashboardResponse = t.Object({
  profile: userResponse,
  todayCheckIn: t.Union([checkInResponse, t.Null()]),
  recentCheckIns: t.Array(checkInResponse),
  issues: t.Array(issueResponse),
});

const bearerSecurity = [{ BearerAuth: [] }];

export const openApiPlugin = openapi({
  path: "/openapi",
  provider: "scalar",
  documentation: {
    info: {
      title: "Problem Tracker API",
      version: "0.1.0",
      description:
        "Authentication, daily check-in, dashboard, and issue tracking APIs.",
    },
    tags: [
      { name: "System", description: "Service health and diagnostics." },
      {
        name: "Auth",
        description: "Register, login, and current user profile.",
      },
      { name: "Dashboard", description: "Authenticated dashboard data." },
      { name: "CheckIns", description: "Daily check-in workflow." },
      {
        name: "Issues",
        description: "Problem records, next-step analysis, and solutions.",
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  scalar: {
    theme: "default",
    layout: "modern",
  },
});

export const routeDocs = {
  health: {
    response: t.Object({
      status: t.String(),
      databaseMode: t.String(),
      timestamp: t.String(),
    }),
    detail: {
      tags: ["System"],
      summary: "Health check",
      description:
        "Returns service health, active database mode, and server timestamp.",
    },
  },
  register: {
    body: schemas.registerBody,
    response: {
      200: authResponse,
      409: schemas.messageResponse,
      422: schemas.messageResponse,
    },
    detail: {
      tags: ["Auth"],
      summary: "Register user",
      description: "Creates a user account and returns a JWT token.",
    },
  },
  login: {
    body: schemas.loginBody,
    response: {
      200: authResponse,
      401: schemas.messageResponse,
      422: schemas.messageResponse,
    },
    detail: {
      tags: ["Auth"],
      summary: "Login",
      description: "Authenticates a user and returns a JWT token.",
    },
  },
  me: {
    response: {
      200: t.Object({ user: userResponse }),
      401: schemas.messageResponse,
    },
    detail: {
      tags: ["Auth"],
      summary: "Current user",
      description: "Returns the current authenticated user profile.",
      security: bearerSecurity,
    },
  },
  dashboard: {
    response: {
      200: dashboardResponse,
      401: schemas.messageResponse,
    },
    detail: {
      tags: ["Dashboard"],
      summary: "Dashboard data",
      description:
        "Returns profile, today check-in, recent check-ins, and issue records.",
      security: bearerSecurity,
    },
  },
  createCheckIn: {
    body: schemas.checkInBody,
    response: {
      200: dashboardResponse,
      401: schemas.messageResponse,
      409: schemas.messageResponse,
      422: schemas.messageResponse,
    },
    detail: {
      tags: ["CheckIns"],
      summary: "Create daily check-in",
      description: "Creates today check-in record for the authenticated user.",
      security: bearerSecurity,
    },
  },
  createIssue: {
    body: schemas.issueBody,
    response: {
      200: dashboardResponse,
      401: schemas.messageResponse,
      422: schemas.messageResponse,
    },
    detail: {
      tags: ["Issues"],
      summary: "Create issue record",
      description: "Stores a recent problem, next-step analysis, and solution.",
      security: bearerSecurity,
    },
  },
};
