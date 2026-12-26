import { rateLimit } from "express-rate-limit";

// Keyed on the email, not the IP: every browser reaches us through the web server's address.
// Known limits: anyone can lock an account out for 15 minutes, and trying one password
// against many emails is not slowed. Fixing both needs the real client IP from the proxy.
const limiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10, // failed attempts per email
    skipSuccessfulRequests: true,
    keyGenerator: (req) => req.body.email,
    message: { error: "Too many attempts. Try again in 15 minutes." },
  });

// Separate counters, so failed signups cannot lock someone out of logging in.
export const signupLimiter = limiter();
export const loginLimiter = limiter();
