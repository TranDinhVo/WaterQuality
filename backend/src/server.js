require("dotenv").config();
const app = require("./app");
const { connectDB, closeDB } = require("./config/database");
const logger = require("./utils/logger");

const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || "localhost";

let server;

const start = async () => {
  try {
    console.log("\n🚀 Starting Water Quality Management System...\n");

    // Connect to database
    await connectDB();

    // Start server
    server = app.listen(PORT, HOST, () => {
      console.log("\n✓ Server started successfully!");
      console.log(`  Environment: ${process.env.NODE_ENV}`);
      console.log(`  API URL: http://${HOST}:${PORT}`);
      console.log(`  Health Check: http://${HOST}:${PORT}/health`);
      console.log(`  API Docs: http://${HOST}:${PORT}/api/v1`);
      console.log("\n📊 Ready to accept requests!\n");

      logger.info("Server started successfully", {
        port: PORT,
        environment: process.env.NODE_ENV,
      });
    });
  } catch (error) {
    console.error("\n✗ Failed to start server:", error.message);
    logger.error("Server startup error:", error);
    process.exit(1);
  }
};

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`\n\n🛑 ${signal} received. Shutting down gracefully...`);

  if (server) {
    server.close(async () => {
      console.log("✓ HTTP server closed");
      await closeDB();
      console.log("✓ Shutdown complete\n");
      process.exit(0);
    });
  }

  // Force close after 10 seconds
  setTimeout(() => {
    console.error(
      "⚠ Could not close connections in time, forcefully shutting down"
    );
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Handle uncaught errors
process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection:", { reason, promise });
  console.error("Unhandled Rejection:", reason);
});

start();
