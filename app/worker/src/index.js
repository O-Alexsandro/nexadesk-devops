const pino = require("pino");
const logger = pino({ level: process.env.LOG_LEVEL || "info" });

// Simulated async worker loop
const intervalMs = Number(process.env.WORK_INTERVAL_MS || 3000);

logger.info({ intervalMs }, "Worker started");
setInterval(() => {
  logger.info({ job: "process-ticket-events" }, "tick");
}, intervalMs);
