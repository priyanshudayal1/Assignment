import { z } from "zod";

const error = "Ask a question of up to 1000 characters.";

export const askSchema = z.preprocess(
  (body) => body ?? {},
  z.object({
    question: z.preprocess((value) => String(value ?? ""), z.string().trim().min(1, error).max(1000, error)),
  }),
);
