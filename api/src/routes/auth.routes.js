import { Router } from "express";
import * as controller from "../controllers/auth.controller.js";
import { loginLimiter, signupLimiter } from "../middlewares/rateLimit.js";
import { requireUser } from "../middlewares/requireUser.js";
import { validate } from "../middlewares/validate.js";
import { loginSchema, signupSchema } from "../schemas/auth.schema.js";

export const authRoutes = Router()
  .post("/signup", validate(signupSchema), signupLimiter, controller.signup)
  .post("/login", validate(loginSchema), loginLimiter, controller.login)
  .post("/logout", controller.logout)
  .get("/me", requireUser, controller.me);
