const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const healthRoutes = require("./routes/health");
const uploadRoutes = require("./routes/uploads");
const jobsRoutes = require("./routes/jobs");
const analyticsRoutes = require("./routes/analytics");
const { notFoundHandler, errorHandler } = require("./utils/errors");

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
  }),
);
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.use("/api/health", healthRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/analytics", analyticsRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = { app };
