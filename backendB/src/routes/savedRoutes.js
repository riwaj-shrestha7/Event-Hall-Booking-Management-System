import { Router } from "express";
import { AppError } from "../utils/AppError.js";
import { authorize } from "../middleware/authMiddleware.js";
import { findById } from "../models/hallModel.js";
import * as Saved from "../models/savedModel.js";

const router = Router();
router.use(authorize("customer"));

async function readHallId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1 || !(await findById(id))) {
    throw new AppError("Hall not found", 404);
  }
  return id;
}

router.get("/", async (req, res) => res.json(await Saved.findSaved(req.user.id)));

router.post("/:hallId", async (req, res) => {
  await Saved.save(req.user.id, await readHallId(req.params.hallId));
  res.status(201).json({ message: "Hall saved" });
});

router.delete("/:hallId", async (req, res) => {
  await Saved.unsave(req.user.id, await readHallId(req.params.hallId));
  res.json({ message: "Hall removed" });
});

export default router;
