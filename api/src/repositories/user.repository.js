import { db } from "../db/pool.js";

/** The new user, or undefined if the email is taken. */
export async function createUser(email, passwordHash) {
  const { rows } = await db.query(
    "insert into users (email, password_hash) values ($1, $2) on conflict (email) do nothing returning id, email",
    [email, passwordHash],
  );
  return rows[0];
}

export async function findUserByEmail(email) {
  const { rows } = await db.query("select * from users where email = $1", [email]);
  return rows[0];
}

export async function findUserById(id) {
  const { rows } = await db.query("select email from users where id = $1", [id]);
  return rows[0];
}
