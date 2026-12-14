import { rateLimit } from "express-rate-limit";
import { env } from "../config/env.js";
import { fail } from "../utils/asyncHandler.js";
import { extractToken, verifyToken } from "../utils/jwt.js";

/* --------------------------- NoSQL injection --------------------------- */
/**
 * Strips MongoDB operators ($gt, $where, ...) from user input so query
 * objects can never be abused for injection (replaces express-mongo-sanitize).
 */
export function sanitizeNoSql(req, _res, next) {
  const clean = (value) => {
    if (Array.isArray(value)) return value.map(clean);
    if (value && typeof value === "object") {
      const out = {};
      for (const [k, v] of Object.entries(value)) {
        if (k.startsWith("$") || k.includes(".")) continue;
        out[k] = clean(v);
      }
      return out;
    }
    return value;
  };
  if (req.body) req.body = clean(req.body);
  // Express 5: req.query is a getter-only property; clean keys in place
  const q = req.query;
  if (q && typeof q === "object") {
    for (const k of Object.keys(q)) {
      if (k.startsWith("$") || k.includes(".")) delete q[k];
      else q[k] = clean(q[k]);
    }
  }
  if (req.params) req.params = clean(req.params);
  next();
}

/* ------------------------------ rate limits ------------------------------ */
export const globalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MIN * 60 * 1000,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "FAILED", message: "Too many requests, please try again later." },
});

export const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: env.OTP_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "FAILED", message: "Too many OTP requests, please try again after an hour." },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "FAILED", message: "Too many login attempts, please try again later." },
});

/* --------------------------------- auth --------------------------------- */
/** JWT guard: accepts Bearer token or the legacy auth cookie */
export function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) return fail(res, "Authentication required.", 401);
  try {
    req.user = verifyToken(token);
    return next();
  } catch {
    return fail(res, "Invalid or expired session, please login again.", 401);
  }
}

/** legacy endpoints were open; keep them open but allow a soft guard for office routes */
export function requireAuthSoft(req, res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = verifyToken(token);
    } catch {
      /* keep legacy behaviour: office lists stay reachable without a valid token */
    }
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return fail(res, "Authentication required.", 401);
    if (!roles.includes(req.user.userType)) return fail(res, "Access denied.", 403);
    next();
  };
}
