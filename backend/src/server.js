import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { startEscalationJob } from "./jobs/escalationJob.js";

async function main() {
  await connectDB(env.MONGO_URI);
  const server = app.listen(env.PORT, "0.0.0.0", () => {
    console.info(`[server] Vande Mataram backend listening on :${env.PORT} (${env.NODE_ENV})`);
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
