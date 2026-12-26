import pino from "pino";

// The cookie is the session: it must never reach the logs.
export const logger = pino({
  redact: ["req.headers.cookie", "req.headers.authorization", 'res.headers["set-cookie"]'],
});
