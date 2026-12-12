
import { Router } from "express";

import {getHalls, getHallById, createHall, updateHall, deleteHall} from "../controllers/hallController.js";

const router = Router();

// Get all halls
router.get("/", getHalls);

// Get hall by ID
router.get("/:id", getHallById);

// Create new hall
router.post("/", createHall);

// Update hall
router.put("/:id", updateHall);

// Delete hall
router.delete("/:id", deleteHall);

export default router;
