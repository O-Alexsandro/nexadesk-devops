const express = require("express");
const pino = require("pino");
const pinoHttp = require("pino-http");

const app = express();
const logger = pino({ level: process.env.LOG_LEVEL || "info" });

app.use(pinoHttp({ logger }));

app.get("/health", (_, res) => res.status(200).json({ status: "ok" }));
app.get("/ready",  (_, res) => res.status(200).json({ status: "ready" }));

app.get("/api/ping", (req, res) => {
  req.log.info({ route: "/api/ping" }, "ping");
  res.json({ pong: true, ts: new Date().toISOString() });
});

const port = process.env.PORT || 3000;
app.listen(port, () => logger.info({ port }, "API started"));
