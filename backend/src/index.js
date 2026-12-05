import { env } from "./config/env.js";
import { connectDB, disconnectDB } from "./db/index.js";
import { app } from "./app.js";
import { ensureContent } from "./services/content.js";

let server;

const shutdown = async (signal) => {
  console.log(`${signal} received, shutting down...`);
  const force = setTimeout(() => process.exit(1), 10000);
  force.unref();
  try {
    if (server) await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  } finally {
    process.exit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => console.error("Unhandled rejection:", reason));
process.on("uncaughtException", (error) => {
  console.error("Uncaught exception:", error);
  process.exit(1);
});

try {
  await connectDB();
  await ensureContent();
  server = app.listen(env.PORT, () => console.log(`Socialize API listening on port ${env.PORT}`));
} catch (error) {
  console.error("Failed to start server:", error);
  process.exit(1);
}
