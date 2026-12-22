import pg from "pg";

export const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// Without this, losing an idle connection (a database restart) crashes the API.
db.on("error", (error) => console.error("database connection lost:", error.message));
