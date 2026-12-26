import pg from "pg";
import { env } from "../config/env.js";
import { logger } from "../config/logger.js";

export const db = new pg.Pool({ connectionString: env.DATABASE_URL });

// Without this, losing an idle connection (a database restart) crashes the API.
db.on("error", (error) => logger.error(error, "database connection lost"));
