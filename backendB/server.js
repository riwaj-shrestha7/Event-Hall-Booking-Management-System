
import express from "express";
import cookieParser from "cookie-parser";

import hallsRoutes from "./src/routes/hallRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";

import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";

import { initDb } from "./src/config/initDb.js";

const app = express();
const PORT = 8000;

app.use(express.json());
app.use(cookieParser());
app.use(logger);

app.get("/", (req, res) => {
  res.send("Backend says hello to you!");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "Server is healthy",
  });
});

app.get("/api/about", (req, res) => {
  res.json({
    project: "HallMate",
    version: "v1.2.1",
  });
});

app.use("/api/halls", hallsRoutes);
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await initDb();

    app.listen(PORT, () => {
      console.log(`HallMate server started at port ${PORT}`);
    });
  } catch (error) {
    console.error("Could not start the server:", error.message);
    process.exit(1);
  }
}

start();
