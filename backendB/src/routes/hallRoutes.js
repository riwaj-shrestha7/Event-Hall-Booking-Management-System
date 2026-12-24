import { Router } from "express";

import {
  getHalls,
  getHallById,
  createHall,
  updateHall,
  deleteHall,
  updateHallImage
} from "../controllers/hallController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";

import { uploadHallImage } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";

const router = Router();

// Anyone can view halls
router.get("/", getHalls);
router.get("/:id", getHallById);

// Only logged-in Admin can manage halls
router.post("/", protect, authorize("admin"), createHall);
router.put("/:id", protect, authorize("admin"), updateHall);
router.delete("/:id", protect, authorize("admin"), deleteHall);

router.put("/:id/image", protect, authorize("admin"), uploadHallImage, checkFileSignature, updateHallImage);

export default router;