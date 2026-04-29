import "dotenv/config";

const defaultOrigins = ["http://127.0.0.1:5173", "http://localhost:5173"];

const rawOrigins = process.env.CORS_ORIGIN?.trim();

export const config = {
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST?.trim() || "0.0.0.0",
  jwtSecret: process.env.JWT_SECRET?.trim() || "change-this-secret",
  databaseUrl: process.env.DATABASE_URL?.trim() || "",
  corsOrigins: rawOrigins
    ? rawOrigins.split(",").map((value) => value.trim())
    : defaultOrigins,
};

export const isDevelopment = process.env.NODE_ENV !== "production";
