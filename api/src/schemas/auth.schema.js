import { z } from "zod";

// Anything sent is read as a string, so a missing field gets the same message as a bad one.
const text = (schema) => z.preprocess((value) => String(value ?? ""), schema);
const body = (shape) => z.preprocess((value) => value ?? {}, z.object(shape));

// The length limit comes first and aborts, so the regex never sees a huge string (it backtracks).
const address = z.string().max(254, { error: "Enter a valid email.", abort: true });
const email = (schema) => text(z.string().trim().toLowerCase().pipe(schema));

export const signupSchema = body({
  email: email(address.regex(/^\S+@\S+\.\S+$/, "Enter a valid email.")),
  password: text(
    z
      .string()
      // bcrypt ignores everything after 72 bytes.
      .refine((p) => p.length >= 8 && Buffer.byteLength(p) <= 72, "Password must be 8 to 72 characters."),
  ),
});

export const loginSchema = body({ email: email(address), password: text(z.string()) });
