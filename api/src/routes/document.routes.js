import { Router } from "express";
import * as controller from "../controllers/document.controller.js";
import { documentUpload } from "../middlewares/upload.js";

export const documentRoutes = Router()
  .get("/", controller.list)
  .post("/", documentUpload, controller.upload)
  .get("/:id", controller.get)
  .delete("/:id", controller.remove);
