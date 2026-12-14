import mongoose from "mongoose";
import { env } from "./env.js";

mongoose.set("strictQuery", true);
// NOTE: mongoose's own sanitizeFilter is intentionally NOT enabled: it rewrites
// legitimate operator queries ({$gte: date} etc.) and breaks them. Injection
// defence happens in the sanitizeNoSql middleware on actual user input.
mongoose.set("autoIndex", true);

export async function connectDB(uri = env.MONGO_URI) {
  const full = uri.endsWith("/") ? `${uri}${env.MONGO_DB}` : `${uri}/${env.MONGO_DB}`;
  await mongoose.connect(full, {
    serverSelectionTimeoutMS: 8000,
    autoIndex: true,
  });
  console.info(`✅ MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  console.info("MongoDB disconnected");
}
