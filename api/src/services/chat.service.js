import createError from "http-errors";
import * as ai from "../clients/ai.client.js";

export const ask = ai.ask;

export async function transcribe(file) {
  if (!file) throw createError(400, "No recording received.");
  return ai.transcribe(file.buffer);
}
