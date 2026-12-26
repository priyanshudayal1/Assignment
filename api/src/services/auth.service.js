import bcrypt from "bcryptjs";
import createError from "http-errors";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import * as users from "../repositories/user.repository.js";

const session = (user) => ({
  token: jwt.sign({ userId: user.id }, env.JWT_SECRET, { expiresIn: "7d" }),
  email: user.email,
});

export async function signup({ email, password }) {
  const user = await users.createUser(email, await bcrypt.hash(password, 10));
  if (!user) throw createError(409, "That email is already registered.");
  return session(user);
}

export async function login({ email, password }) {
  const user = await users.findUserByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    throw createError(401, "Wrong email or password.");
  return session(user);
}

export const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] }).userId;

export async function currentUser(userId) {
  const user = await users.findUserById(userId);
  if (!user) throw createError(401, "Please log in.");
  return user;
}
