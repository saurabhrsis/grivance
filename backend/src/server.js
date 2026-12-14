import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { startEscalationJob } from "./jobs/escalationJob.js";

async function main() {
  try {
    await connectDB(env.MONGO_URI);
  } catch (e) {
    if (env.NODE_ENV === "production") throw e;
    // dev: fall back to the in-memory store so every endpoint keeps serving
    // live request/response cycles with demo data while Mongo is unreachable
    const { default: mongoose } = await import("mongoose");
    mongoose.set("bufferCommands", false);
    const { enableMemoryMode } = await import("./config/memdb.js");
    await enableMemoryMode();
    console.warn(`[server] database unreachable (${e.message}); serving live data from the in-memory store`);
  }
  const server = app.listen(env.PORT, "0.0.0.0", () => {
    console.info(`[server] Vande Mataram backend listening on :${env.PORT} (${env.NODE_ENV})`);
    console.info(`[server] API docs: http://localhost:${env.PORT}/api-docs`);
  });
  startEscalationJob();

  const shutdown = (signal) => {
    console.info(`[server] ${signal} received, shutting down`);
    server.close(() => {
      import("mongoose").then(({ default: m }) => m.connection.close(false)).finally(() => process.exit(0));
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
}

main().catch((e) => {
  console.error("[server] fatal:", e);
  process.exit(1);
});
