import { jwt } from "@elysiajs/jwt";

import { config } from "./config.js";
import { query } from "./database.js";

export type SafeUser = {
  id: string;
  name: string;
  email: string;
  created_at: string;
};

type AuthContext = {
  headers: Record<string, string | undefined>;
  jwt: {
    verify: (token: string) => Promise<unknown>;
  };
};

export function createJwtPlugin() {
  return jwt({
    name: "jwt",
    secret: config.jwtSecret,
  });
}

export async function requireUser(context: AuthContext) {
  const authorization = context.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  const token = authorization.slice("Bearer ".length).trim();

  if (!token) {
    return null;
  }

  const payload = await context.jwt.verify(token);

  if (
    !payload ||
    typeof payload !== "object" ||
    !("sub" in payload) ||
    typeof payload.sub !== "string"
  ) {
    return null;
  }

  const result = await query<SafeUser>(
    `
      SELECT id, name, email, created_at
      FROM users
      WHERE id = $1
      LIMIT 1;
    `,
    [payload.sub],
  );

  return result.rows[0] ?? null;
}
