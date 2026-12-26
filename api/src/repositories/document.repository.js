import { db } from "../db/pool.js";

export async function listDocuments(userId) {
  const { rows } = await db.query(
    "select id, name, created_at from documents where user_id = $1 order by id desc",
    [userId],
  );
  return rows;
}

/** One of this user's documents with its text, or undefined. */
export async function findDocument(id, userId) {
  const { rows } = await db.query(
    "select id, name, content from documents where id = $1 and user_id = $2",
    [id, userId],
  );
  return rows[0];
}

export async function createDocument(userId, name, content) {
  const { rows } = await db.query(
    "insert into documents (user_id, name, content) values ($1, $2, $3) returning id, name, created_at",
    [userId, name, content],
  );
  return rows[0];
}

/** True if a row was deleted. The user_id condition stops one user deleting another's document. */
export async function deleteDocument(id, userId) {
  const { rowCount } = await db.query("delete from documents where id = $1 and user_id = $2", [id, userId]);
  return rowCount > 0;
}
