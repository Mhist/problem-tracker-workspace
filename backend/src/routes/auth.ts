import { randomUUID } from "node:crypto";

import bcrypt from "bcryptjs";
import { Elysia } from "elysia";

import { createJwtPlugin, requireUser, type SafeUser } from "../auth.js";
import { query } from "../database.js";
import { messages } from "../messages.js";
import { routeDocs } from "../openapi.js";
import { findUserByEmail, toAuthResponse } from "../services/users.js";
import { toIsoString } from "../utils/date.js";

export const authRoutes = new Elysia({ prefix: "/auth" })
  .use(createJwtPlugin())
  .post(
    "/register",
    async ({ body, status, jwt }) => {
      const existingUser = await findUserByEmail(body.email);

      if (existingUser) {
        return status(409, { message: messages.emailExists });
      }

      const passwordHash = await bcrypt.hash(body.password, 10);
      const userId = randomUUID();

      const insertResult = await query<SafeUser>(
        `
          INSERT INTO users (id, name, email, password_hash)
          VALUES ($1, $2, $3, $4)
          RETURNING id, name, email, created_at;
        `,
        [userId, body.name.trim(), body.email.toLowerCase(), passwordHash],
      );

      const user = insertResult.rows[0];
      const token = await jwt.sign({
        sub: user.id,
        email: user.email,
      });

      return toAuthResponse(user, token);
    },
    routeDocs.register,
  )
  .post(
    "/login",
    async ({ body, status, jwt }) => {
      const user = await findUserByEmail(body.email);

      if (!user) {
        return status(401, { message: messages.invalidCredentials });
      }

      const isMatched = await bcrypt.compare(body.password, user.password_hash);

      if (!isMatched) {
        return status(401, { message: messages.invalidCredentials });
      }

      const token = await jwt.sign({
        sub: user.id,
        email: user.email,
      });

      return toAuthResponse(user, token);
    },
    routeDocs.login,
  )
  .get(
    "/me",
    async (context) => {
      const user = await requireUser(context);

      if (!user) {
        return context.status(401, { message: messages.unauthorized });
      }

      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: toIsoString(user.created_at),
        },
      };
    },
    routeDocs.me,
  );
