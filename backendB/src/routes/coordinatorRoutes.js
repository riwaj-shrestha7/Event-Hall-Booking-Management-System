import { Router } from "express";
import { AppError } from "../utils/AppError.js";
import { authorize } from "../middleware/authMiddleware.js";
import * as User from "../models/userModel.js";

const router = Router();
router.use(authorize("admin"));

async function decide(req, res, action, message) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || !(await action(id))) {
    throw new AppError("Request not found", 404);
  }
  res.json({ message });
}

router.get("/pending", async (req, res) => res.json(await User.findPendingCoordinators()));
router.patch("/:id/approve", (req, res) => decide(req, res, User.approveCoordinator, "Coordinator approved"));
router.delete("/:id", (req, res) => decide(req, res, User.rejectCoordinator, "Request rejected"));

export default router;
