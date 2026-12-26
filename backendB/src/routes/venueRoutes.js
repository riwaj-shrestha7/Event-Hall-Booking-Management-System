import { Router } from "express";
import { AppError } from "../utils/AppError.js";
import { authorize } from "../middleware/authMiddleware.js";
import { uploadVenueImage } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import { removeUpload } from "../utils/files.js";
import { findById as findHall } from "../models/hallModel.js";
import * as Venue from "../models/venueModel.js";

const router = Router();

async function findProposal(req) {
  const id = Number(req.params.id);
  const venue = Number.isInteger(id) && id > 0 ? await Venue.findById(id) : null;
  const allowed = venue && (req.user.role === "admin" || venue.coordinator_id === req.user.id);
  if (!allowed) throw new AppError("Proposal not found", 404);
  return venue;
}

async function readProposal(body) {
  const values = {};
  for (const key of ["about", "food", "decoration", "lighting"]) {
    const text = body?.[key];
    if (typeof text !== "string" || !text.trim() || text.length > 1000) {
      throw new AppError(`Please fill in ${key}`, 400);
    }
    values[key] = text.trim();
  }
  for (const key of ["max_people", "price_per_plate", "decoration_price", "lighting_price"]) {
    const number = Number(body[key]);
    if (body[key] === "" || !(number >= 0 && number < 1e7)) throw new AppError(`Enter a valid ${key}`, 400);
    values[key] = number;
  }
  const hall = Number.isInteger(Number(body.hall_id)) && (await findHall(Number(body.hall_id)));
  if (!hall) throw new AppError("Choose a hall", 400);
  if (!Number.isInteger(values.max_people) || values.max_people < 1 || values.max_people > hall.capacity) {
    throw new AppError(`People must be between 1 and ${hall.capacity}`, 400);
  }
  return { hall_id: hall.id, ...values };
}

router.get("/", async (req, res) => res.json(await Venue.findFor(req.user)));

router.post("/", authorize("technician"), async (req, res) => {
  res.status(201).json(await Venue.create(req.user.id, await readProposal(req.body)));
});

router.post("/:id/photos", authorize("technician"), uploadVenueImage, checkFileSignature, async (req, res) => {
  if (!req.file) throw new AppError("Choose an image to upload", 400);
  const imagePath = `venues/${req.file.filename}`;
  try {
    const venue = await findProposal(req);
    if (venue.images.length >= 4) throw new AppError("A proposal can have 4 photos", 400);
    res.status(201).json(await Venue.addImage(venue.id, imagePath));
  } catch (error) {
    await removeUpload(imagePath);
    throw error;
  }
});

router.patch("/:id/status", authorize("admin"), async (req, res) => {
  const { status } = req.body ?? {};
  if (!["approved", "rejected"].includes(status)) throw new AppError("Invalid status", 400);
  const venue = await findProposal(req);
  res.json(await Venue.setStatus(venue.id, status));
});

router.delete("/:id", authorize("admin", "technician"), async (req, res) => {
  const venue = await findProposal(req);
  await Venue.remove(venue.id);
  await Promise.all(venue.images.map(removeUpload));
  res.json({ message: "Proposal deleted" });
});

export default router;