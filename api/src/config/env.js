import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  PYTHON_URL: z.url(),
  PORT: z.coerce.number().default(4000),
});

const result = schema.safeParse(process.env);
if (!result.success) throw new Error(`Invalid environment:\n${z.prettifyError(result.error)}`);

export const env = result.data;
