import dotenv from "dotenv";
import "dotenv/config";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().default(3013),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  MONGO_URI: z.string().min(1).default("mongodb://127.0.0.1:27017"),
  MONGO_DB: z.string().min(1).default("nagpurGrievancePrototype"),
  SECRET_KEY: z.string().min(16, "SECRET_KEY must be at least 16 characters").default("dev-only-secret-key-change-me"),
  JWT_EXPIRE_TIME: z.string().default("1d"),
  AUTH_COOKIE: z.string().default("ngpPrototypeToken"),
  CORS_ORIGINS: z.string().default("*"),
  RATE_LIMIT_WINDOW_MIN: z.coerce.number().default(15),
  RATE_LIMIT_MAX: z.coerce.number().default(300),
  OTP_RATE_LIMIT_MAX: z.coerce.number().default(10),
  UPLOAD_DIR: z.string().default("uploads"),
  MAX_FILE_MB: z.coerce.number().default(5),
  ALLOW_SAMPLE_SEED: z.coerce.boolean().default(false),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("❌ Invalid environment configuration:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === "production";
