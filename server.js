require("dotenv").config();
const app = require("./src/app");

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log("");
  console.log("╔══════════════════════════════════════════════════════╗");
  console.log("║       Finance Dashboard Backend  ·  Running          ║");
  console.log("╠══════════════════════════════════════════════════════╣");
  console.log(`║  Server  →  http://localhost:${PORT}                    ║`);
  console.log(`║  API Doc →  http://localhost:${PORT}/api-docs           ║`);
  console.log(`║  Health  →  http://localhost:${PORT}/health             ║`);
  console.log("╚══════════════════════════════════════════════════════╝");
  console.log("");
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Closing HTTP server...");
  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("\nSIGINT received. Shutting down gracefully...");
  server.close(() => {
    console.log("Server shut down.");
    process.exit(0);
  });
});
