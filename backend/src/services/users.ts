import type { SafeUser } from "../auth.js";
import { query } from "../database.js";
import { toIsoString } from "../utils/date.js";

export type UserRecord = SafeUser & {
  password_hash: string;
};

export async function findUserByEmail(email: string) {
  const result = await query<UserRecord>(
    `
      SELECT id, name, email, password_hash, created_at
      FROM users
      WHERE email = $1
      LIMIT 1;
    `,
    [email.toLowerCase()],
  );

  return result.rows[0] ?? null;
}

export function toAuthResponse(user: SafeUser, token: string) {
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: toIsoString(user.created_at),
    },
  };
}
