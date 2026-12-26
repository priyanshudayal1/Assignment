import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { logger } from "./config/logger.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { requireUser } from "./middlewares/requireUser.js";
import { authRoutes } from "./routes/auth.routes.js";
import { chatRoutes } from "./routes/chat.routes.js";
import { documentRoutes } from "./routes/document.routes.js";

export const app = express();
app.use(pinoHttp({ logger }), helmet(), express.json(), cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/documents", requireUser, documentRoutes);
app.use("/api", requireUser, chatRoutes);

app.use(errorHandler);
