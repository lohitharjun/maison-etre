import app from "./app.js";
import { env } from "./config/env.js";

// Render requires binding to 0.0.0.0 so requests from its network reach the app
const server = app.listen(env.PORT, "0.0.0.0", () => console.log(`Maison Étre API listening on port ${env.PORT}`));

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}

process.on("unhandledRejection", (reason) => console.error("Unhandled promise rejection:", reason));
process.on("uncaughtException", (err) => { console.error("Uncaught exception:", err); process.exit(1); });
