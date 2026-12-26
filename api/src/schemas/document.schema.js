import { z } from "zod";

// ids are Postgres ints
export const documentId = z.coerce.number().int().positive().max(2 ** 31 - 1).catch(null);
