import mongoose from "mongoose";
import { env } from "./env.js";

mongoose.set("strictQuery", true);
// legacy docs were written by the raw driver: allow reading them as-is
mongoose.set("sanitizeFilter", true);
mongoose.set("autoIndex", !false);

export async function connectDB() {
  const uri = env.MONGO_URI.endsWith("/")
    ? `${env.MONGO_URI}${env.MONGO_DB}`
    : `${env.MONGO_URI}/${env.MONGO_DB}`;
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
    autoIndex: true,
  });
  console.log(`✅ MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
  console.log("MongoDB disconnected");
}
