import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import { env, isProd } from "../config/env.js";
import { fail } from "../utils/asyncHandler.js";

/** zod schema validator for body/query/params */
export const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const first = result.error.issues[0];
    return fail(res, `${first.path.join(".") || "input"}: ${first.message}`, 400);
  }
  req[source] = result.data;
  next();
};

/* -------------------------------- uploads -------------------------------- */
const uploadRoot = path.resolve(process.cwd(), env.UPLOAD_DIR);
fs.mkdirSync(uploadRoot, { recursive: true });

const ALLOWED = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadRoot),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safe}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: env.MAX_FILE_MB * 1024 * 1024, files: 2 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) {
      const err = new Error("Only image, pdf and doc files are allowed");
      err.code = "ONLY_PDF_ARE_ALLOWED";
      return cb(err);
    }
    cb(null, true);
  },
});

/* ------------------------------ error handler ------------------------------ */
export function notFound(req, res) {
  fail(res, `Route ${req.method} ${req.originalUrl} not found`, 404);
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err?.code === "LIMIT_FILE_SIZE") return fail(res, "File to large");
  if (err?.code === "LIMIT_FILE_COUNT") return fail(res, "Maximum 2 files are allowed");
  if (err?.code === "ONLY_PDF_ARE_ALLOWED") return fail(res, "Only image, pdf and doc files are allowed");
  if (/initial connection|bufferCommands/.test(err?.message || "")) {
    return fail(res, "Service temporarily unavailable: database offline", 503);
  }
  if (err?.name === "ValidationError") return fail(res, err.message);
  if (err?.code === 11000) return fail(res, "Duplicate value: " + Object.keys(err.keyPattern || {}).join(", "));
  if (err?.name === "CastError") {
    console.error("[cast]", err.message);
    return fail(res, "Invalid identifier format");
  }
  console.error("[error]", err);
  return fail(res, isProd ? "Internal server error" : err.message, err.status || 500);
}
