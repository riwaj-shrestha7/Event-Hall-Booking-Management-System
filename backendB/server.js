import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import hallsRoutes from "./src/routes/hallRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";

import { logger } from "./src/middleware/logger.js";
import { notFound } from "./src/middleware/notFound.js";
import { errorHandler } from "./src/middleware/errorHandler.js";

import { initDb } from "./src/config/initDb.js";

import path from "node:path";
import profileRoutes from "./src/routes/profileRoutes.js";
import serviceRoutes from "./src/routes/serviceRoutes.js";
import coordinatorRoutes from "./src/routes/coordinatorRoutes.js";
import venueRoutes from "./src/routes/venueRoutes.js";
import savedRoutes from "./src/routes/savedRoutes.js";
import bookingRoutes from "./src/routes/bookingRoutes.js";
import { protect } from "./src/middleware/authMiddleware.js";
import { UPLOAD_ROOT } from "./src/config/paths.js";

const app = express();
const PORT = 8000;

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(logger);

for (const folder of ["avatars", "halls", "venues"]) {
  app.use(`/uploads/${folder}`, express.static(path.join(UPLOAD_ROOT, folder), { maxAge: "7d" }));
}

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

app.use("/api/profile", protect, profileRoutes);
app.use("/api/bookings", protect, bookingRoutes);
app.use("/api/saved", protect, savedRoutes);
app.use("/api/venues", protect, venueRoutes);
app.use("/api/coordinators", protect, coordinatorRoutes);
app.use("/api/services", protect, serviceRoutes);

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
