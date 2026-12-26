import createError from "http-errors";
import { verifyToken } from "../services/auth.service.js";

export function requireUser(req, res, next) {
  try {
    req.userId = verifyToken(req.cookies.token);
  } catch {
    throw createError(401, "Please log in.");
  }
  next();
}
