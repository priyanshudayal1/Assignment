import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import * as chatService from "../services/chat.service.js";

export async function ask(req, res) {
  // The user id comes from the verified cookie, never from the request body.
  const answer = await chatService.ask(req.userId, req.body.question);
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" });
  // pipeline closes both sides if the browser goes away or Python drops.
  await pipeline(Readable.fromWeb(answer), res).catch((error) => req.log.error(error));
}

export const transcribe = async (req, res) => res.json({ text: await chatService.transcribe(req.file) });
