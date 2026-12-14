import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function signToken(userDetails) {
  return jwt.sign(userDetails, env.SECRET_KEY, { expiresIn: env.JWT_EXPIRE_TIME });
}

export function verifyToken(token) {
  return jwt.verify(token, env.SECRET_KEY);
}

/** read token from Authorization header or the legacy cookie */
export function extractToken(req) {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return req.cookies?.[env.AUTH_COOKIE] || null;
}

export function setAuthCookie(res, token) {
  res.cookie(env.AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000,
  });
}
