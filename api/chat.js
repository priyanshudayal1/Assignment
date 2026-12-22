import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { Router } from "express";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5_000_000, files: 1 } });

export const chat = Router();

chat.post("/ask", async (req, res) => {
  const question = String(req.body?.question ?? "").trim();
  if (!question || question.length > 1000)
    return res.status(400).json({ error: "Ask a question of up to 1000 characters." });

  const response = await fetch(`${process.env.PYTHON_URL}/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // The user id comes from the verified cookie, never from the request body.
    body: JSON.stringify({ user_id: req.userId, question }),
  });
  if (!response.ok) return res.status(502).json({ error: "Could not get an answer." });

  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform" });
  // pipeline closes both sides if the browser goes away or Python drops.
  await pipeline(Readable.fromWeb(response.body), res).catch((error) => console.error(error.message));
});

chat.post("/transcribe", upload.single("audio"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No recording received." });

  const form = new FormData();
  form.append("audio", new Blob([req.file.buffer]), "audio");
  const response = await fetch(`${process.env.PYTHON_URL}/transcribe`, { method: "POST", body: form });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = typeof body.detail === "string" ? body.detail : "Could not transcribe.";
    return res.status(response.status === 400 ? 400 : 502).json({ error });
  }
  res.json({ text: body.text });
});
