import cookieParser from "cookie-parser";
import express from "express";
import { auth, requireUser } from "./auth.js";
import { chat } from "./chat.js";
import { documents } from "./documents.js";

const app = express();
app.use(express.json(), cookieParser());

app.use("/api/auth", auth);
app.use("/api/documents", requireUser, documents);
app.use("/api", requireUser, chat);

// Express 5 sends errors thrown in async handlers here.
app.use((error, req, res, next) => {
  if (error.code === "LIMIT_FILE_SIZE")
    return res.status(400).json({
      error: req.path.endsWith("/transcribe") ? "That recording is too large." : "Files must be 1 MB or smaller.",
    });
  if (error.name === "MulterError" || error.type === "entity.parse.failed")
    return res.status(400).json({ error: "Invalid request." });
  console.error(error);
  res.status(500).json({ error: "Something went wrong." });
});

app.listen(4000, () => console.log("API on http://localhost:4000"));
