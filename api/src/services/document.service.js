import createError from "http-errors";
import * as ai from "../clients/ai.client.js";
import { logger } from "../config/logger.js";
import * as documents from "../repositories/document.repository.js";

export const list = documents.listDocuments;

/** The file's text, or null if it is not a readable UTF-8 text file. */
function readText(buffer) {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
    return text.includes("\0") ? null : text; // Postgres cannot store NUL bytes
  } catch {
    return null;
  }
}

export async function upload(userId, file) {
  if (!file) throw createError(400, "Choose a file to upload.");
  if (!/\.(txt|md)$/i.test(file.originalname)) throw createError(400, "Only .txt and .md files are supported.");
  const text = readText(file.buffer);
  if (text === null) throw createError(400, "That file is not readable UTF-8 text.");
  if (!text.trim()) throw createError(400, "That file is empty.");

  const document = await documents.createDocument(userId, file.originalname, text);
  try {
    await ai.ingest(document.id, text);
  } catch (error) {
    // A document without chunks could never be answered from, so do not keep it.
    await documents.deleteDocument(document.id, userId);
    logger.error(error, "ingest failed");
    throw createError(502, "Could not process that file. Please try again.");
  }
  return document;
}

export async function get(userId, id) {
  const document = id === null ? undefined : await documents.findDocument(id, userId);
  if (!document) throw createError(404, "Document not found.");
  return document;
}

export async function remove(userId, id) {
  if (id === null || !(await documents.deleteDocument(id, userId)))
    throw createError(404, "Document not found.");
}
