import createError from "http-errors";
import { env } from "../config/env.js";

const post = (path, options) => fetch(`${env.PYTHON_URL}${path}`, { method: "POST", ...options });
const postJson = (path, data) =>
  post(path, { headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });

export async function ingest(documentId, text) {
  const response = await postJson("/ingest", { document_id: documentId, text });
  if (!response.ok) throw new Error(`ingest answered ${response.status}`);
}

/** The answer as a web stream of server-sent events. */
export async function ask(userId, question) {
  const response = await postJson("/ask", { user_id: userId, question });
  if (!response.ok) throw createError(502, "Could not get an answer.");
  return response.body;
}

export async function transcribe(audio) {
  const form = new FormData();
  form.append("audio", new Blob([audio]), "audio");
  const response = await post("/transcribe", { body: form });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = typeof body.detail === "string" ? body.detail : "Could not transcribe.";
    throw createError(response.status === 400 ? 400 : 502, message);
  }
  return body.text;
}
