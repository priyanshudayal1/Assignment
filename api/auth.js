import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { db } from "./db.js";

const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error("JWT_SECRET is not set");

const WEEK = 7 * 24 * 60 * 60 * 1000;
// httpOnly: page scripts cannot read it. sameSite lax: other sites cannot post with it.
const COOKIE = { httpOnly: true, sameSite: "lax", maxAge: WEEK };

function credentials(body) {
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  return { email, password };
}

function signIn(res, user, status = 200) {
  const token = jwt.sign({ userId: user.id }, SECRET, { expiresIn: "7d" });
  res.cookie("token", token, COOKIE).status(status).json({ email: user.email });
}

export function requireUser(req, res, next) {
  try {
    req.userId = jwt.verify(req.cookies.token, SECRET, { algorithms: ["HS256"] }).userId;
  } catch {
    return res.status(401).json({ error: "Please log in." });
  }
  next();
}

export const auth = Router();

auth.post("/signup", async (req, res) => {
  const { email, password } = credentials(req.body);
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: "Enter a valid email." });
  // bcrypt ignores everything after 72 bytes.
  if (password.length < 8 || Buffer.byteLength(password) > 72)
    return res.status(400).json({ error: "Password must be 8 to 72 characters." });

  const { rows } = await db.query(
    "insert into users (email, password_hash) values ($1, $2) on conflict (email) do nothing returning id, email",
    [email, await bcrypt.hash(password, 10)],
  );
  if (!rows[0]) return res.status(409).json({ error: "That email is already registered." });
  signIn(res, rows[0], 201);
});

auth.post("/login", async (req, res) => {
  const { email, password } = credentials(req.body);
  const { rows } = await db.query("select * from users where email = $1", [email]);
  if (!rows[0] || !(await bcrypt.compare(password, rows[0].password_hash)))
    return res.status(401).json({ error: "Wrong email or password." });
  signIn(res, rows[0]);
});

auth.post("/logout", (req, res) => res.clearCookie("token").status(204).end());

auth.get("/me", requireUser, async (req, res) => {
  const { rows } = await db.query("select email from users where id = $1", [req.userId]);
  if (!rows[0]) return res.status(401).json({ error: "Please log in." });
  res.json(rows[0]);
});
