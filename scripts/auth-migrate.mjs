// Crea/actualiza las tablas de login de Better Auth (user, session, account, verification, rateLimit).
// Uso: DB_HOST=... DB_NAME=... DB_USER=... DB_PASSWORD=... node scripts/auth-migrate.mjs
import mysql from "mysql2/promise";
import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  timezone: "Z",
});
const auth = betterAuth({
  database: pool,
  emailAndPassword: { enabled: true },
  user: { additionalFields: { planId: { type: "string", required: false, defaultValue: "gratis", input: false } } },
  rateLimit: { enabled: true, storage: "database" },
});
const { toBeCreated, toBeAdded, runMigrations, compileMigrations } = await getMigrations(auth.options);
if (process.argv.includes("--sql")) console.log(await compileMigrations());
else {
  console.log("Tablas nuevas:", toBeCreated.map((t) => t.table), "Columnas nuevas:", toBeAdded.map((t) => t.table));
  await runMigrations();
  console.log("Listo.");
}
await pool.end();
