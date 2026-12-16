
import { Router } from "express";

import {
  getHalls,
  getHallById,
  createHall,
  updateHall,
  deleteHall
} from "../controllers/hallController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = Router();

// Anyone can view halls
router.get("/", getHalls);
router.get("/:id", getHallById);

// Only logged-in Admin can manage halls
router.post("/", protect, authorizeRoles("admin"), createHall);
router.put("/:id", protect, authorizeRoles("admin"), updateHall);
router.delete("/:id", protect, authorizeRoles("admin"), deleteHall);

export default router;
