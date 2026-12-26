import * as authService from "../services/auth.service.js";

const WEEK = 7 * 24 * 60 * 60 * 1000;
// httpOnly: page scripts cannot read it. sameSite lax: other sites cannot post with it.
const COOKIE = { httpOnly: true, sameSite: "lax", maxAge: WEEK };

const signIn = (res, { token, email }, status = 200) =>
  res.cookie("token", token, COOKIE).status(status).json({ email });

export const signup = async (req, res) => signIn(res, await authService.signup(req.body), 201);
export const login = async (req, res) => signIn(res, await authService.login(req.body));
export const logout = (req, res) => res.clearCookie("token").status(204).end();
export const me = async (req, res) => res.json(await authService.currentUser(req.userId));
