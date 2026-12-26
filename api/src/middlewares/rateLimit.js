import { rateLimit } from "express-rate-limit";

// Keyed on the email, not the IP: every browser reaches us through the web server's address.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10, // failed attempts per email
  skipSuccessfulRequests: true,
  keyGenerator: (req) => req.body.email,
  message: { error: "Too many attempts. Try again in 15 minutes." },
});
