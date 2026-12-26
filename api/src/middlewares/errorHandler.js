import createError from "http-errors";
import { ZodError } from "zod";

// Express 5 sends errors thrown in async handlers here.
export function errorHandler(error, req, res, next) {
  const send = (status, message) => res.status(status).json({ error: message });

  if (error instanceof ZodError) return send(400, error.issues[0].message);
  if (error.code === "LIMIT_FILE_SIZE")
    return send(400, req.path.endsWith("/transcribe") ? "That recording is too large." : "Files must be 1 MB or smaller.");
  if (error.name === "MulterError" || error.type === "entity.parse.failed") return send(400, "Invalid request.");
  // Errors we threw ourselves carry a message meant for the user. body-parser's have a type.
  if (createError.isHttpError(error) && !error.type) return send(error.status, error.message);

  req.log.error(error);
  send(500, "Something went wrong.");
}
