import { Router } from "express";
import multer from "multer";
import { db } from "./db.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024, files: 1 },
  defParamCharset: "utf8", // otherwise non-English file names are garbled
});

/** The file's text, or null if it is not a readable UTF-8 text file. */
function readText(buffer) {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    return text.includes("\0") ? null : text; // Postgres cannot store NUL bytes
  } catch {
    return null;
  }
}

export const documents = Router();

documents.get("/", async (req, res) => {
  const { rows } = await db.query(
    "select id, name, created_at from documents where user_id = $1 order by id desc",
    [req.userId],
  );
  res.json(rows);
});

documents.post("/", upload.single("file"), async (req, res) => {
  const bad = (error) => res.status(400).json({ error });
  if (!req.file) return bad("Choose a file to upload.");
  const name = req.file.originalname;
  if (!/\.(txt|md)$/i.test(name)) return bad("Only .txt and .md files are supported.");
  const text = readText(req.file.buffer);
  if (text === null) return bad("That file is not readable UTF-8 text.");
  if (!text.trim()) return bad("That file is empty.");

  const { rows } = await db.query(
    "insert into documents (user_id, name, content) values ($1, $2, $3) returning id, name, created_at",
    [req.userId, name, text],
  );
  try {
    const response = await fetch(`${process.env.PYTHON_URL}/ingest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document_id: rows[0].id, text }),
    });
    if (!response.ok) throw new Error(`ingest answered ${response.status}`);
  } catch (error) {
    // A document without chunks could never be answered from, so do not keep it.
    await db.query("delete from documents where id = $1", [rows[0].id]);
    console.error(error);
    return res.status(502).json({ error: "Could not process that file. Please try again." });
  }
  res.status(201).json(rows[0]);
});

documents.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  const valid = Number.isInteger(id) && id > 0 && id < 2 ** 31;
  // The user_id condition is what stops one user deleting another's document.
  const result = valid
    ? await db.query("delete from documents where id = $1 and user_id = $2", [id, req.userId])
    : null;
  if (!result?.rowCount) return res.status(404).json({ error: "Document not found." });
  res.status(204).end();
});
