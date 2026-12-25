import { AppError } from "../utils/AppError.js";
import { removeUpload } from "../utils/files.js";
import { validateHall } from "../utils/validator.js";
import * as Hall from "../models/hallModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError("Invalid hall ID", 400);
  return id;
}

function readHall(body) {
  const error = validateHall(body);
  if (error) throw new AppError(error, 400);
  return {
    name: body.name.trim(),
    location: body.location.trim(),
    capacity: Number(body.capacity),
    price_per_day: Number(body.price_per_day),
    description: body.description?.trim() || "",
  };
}

function found(hall) {
  if (!hall) throw new AppError("Hall not found", 404);
  return hall;
}

export async function getHalls(req, res) {
  const { search, location, activeOnly } = req.query;
  res.json(await Hall.findAll({ search: search || location, activeOnly: activeOnly === "true" }));
}

export async function getHallById(req, res) {
  res.json(found(await Hall.findById(parseId(req.params.id))));
}

export async function createHall(req, res) {
  const hall = await Hall.create(readHall(req.body));
  res.status(201).json({ message: "Hall created successfully", hall });
}

export async function updateHall(req, res) {
  const id = parseId(req.params.id);
  let hall = found(await Hall.update(id, readHall(req.body)));
  if (typeof req.body.is_active === "boolean") {
    hall = await Hall.updateStatus(id, req.body.is_active);
  }
  res.json({ message: "Hall updated successfully", hall });
}

export async function deleteHall(req, res) {
  const hall = found(await Hall.remove(parseId(req.params.id)));
  await removeUpload(hall.image_path);
  res.json({ message: "Hall deleted successfully", hall });
}

export async function updateHallImage(req, res) {
  if (!req.file) throw new AppError("Choose an image to upload", 400);
  const newPath = `halls/${req.file.filename}`;
  try {
    const current = found(await Hall.findById(parseId(req.params.id)));
    const hall = await Hall.setImage(current.id, newPath);
    await removeUpload(current.image_path);
    res.json({ message: "Hall image updated", hall });
  } catch (error) {
    await removeUpload(newPath);
    throw error;
  }
}
