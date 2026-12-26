import { Router } from "express";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_ROOT } from "../config/paths.js";
import { AppError } from "../utils/AppError.js";
import { authorize } from "../middleware/authMiddleware.js";
import { uploadVenueImage } from "../middleware/upload.js";
import { checkFileSignature } from "../middleware/checkFileSignature.js";
import { removeUpload } from "../utils/files.js";
import * as Hall from "../models/hallModel.js";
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
  for (const [key, max] of [["name", 150], ["location", 200]]) {
    const text = body[key];
    if (typeof text !== "string" || !text.trim() || text.length > max) {
      throw new AppError(`Please fill in ${key}`, 400);
    }
    values[key] = text.trim();
  }
  const price = Number(body.price_per_day);
  if (body.price_per_day === "" || !(price >= 0 && price < 1e8)) {
    throw new AppError("Enter a valid price per day", 400);
  }
  if (!Number.isInteger(values.max_people) || values.max_people < 1) {
    throw new AppError("Enter how many people the hall can hold", 400);
  }
  return { ...values, price_per_day: price };
}

// Accepting a request creates the hall, with a copy of its first photo
async function addHall(venue) {
  const hall = await Hall.create({
    name: venue.name,
    location: venue.location,
    capacity: venue.max_people,
    price_per_day: venue.price_per_day,
    description: venue.about,
  });
  await Venue.linkHall(venue.id, hall.id);
  if (venue.images[0]) {
    const imagePath = `halls/${crypto.randomUUID()}${path.extname(venue.images[0])}`;
    await fs.copyFile(path.join(UPLOAD_ROOT, venue.images[0]), path.join(UPLOAD_ROOT, imagePath));
    await Hall.setImage(hall.id, imagePath);
  }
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
  if (venue.status !== "pending") throw new AppError("This request is already decided", 400);
  if (status === "approved" && !venue.hall_id) await addHall(venue);
  res.json(await Venue.setStatus(venue.id, status));
});

router.delete("/:id", authorize("admin", "technician"), async (req, res) => {
  const venue = await findProposal(req);
  await Venue.remove(venue.id);
  await Promise.all(venue.images.map(removeUpload));
  res.json({ message: "Proposal deleted" });
});

export default router;
