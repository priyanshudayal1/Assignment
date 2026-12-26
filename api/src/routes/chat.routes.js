import { Router } from "express";
import * as controller from "../controllers/chat.controller.js";
import { audioUpload } from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import { askSchema } from "../schemas/chat.schema.js";

export const chatRoutes = Router()
  .post("/ask", validate(askSchema), controller.ask)
  .post("/transcribe", audioUpload, controller.transcribe);
