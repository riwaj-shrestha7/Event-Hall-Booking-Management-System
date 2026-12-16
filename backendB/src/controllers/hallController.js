import {
  findAll, findById, create, update, remove
} from "../models/hallModel.js";

// Get all halls or search by name/location
export async function getHalls(req, res) {
  const { search, location, activeOnly } = req.query;

  const halls = await findAll({
    search: search || location,
    activeOnly: activeOnly === "true"
  });

  res.json(halls);
}

// Get a single hall
export async function getHallById(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid hall ID" });
  }

  const hall = await findById(id);

  if (!hall) {
    return res.status(404).json({ message: "Hall not found" });
  }

  res.json(hall);
}

// Create hall
export async function createHall(req, res) {
  const { name, location, capacity, price_per_day, description } = req.body;

  if (
    !name?.trim() ||
    !location?.trim() ||
    capacity === undefined ||
    price_per_day === undefined ||
    capacity === "" ||
    price_per_day === ""
  ) {
    return res.status(400).json({
      message: "Name, location, capacity and price are required"
    });
  }

  const numericCapacity = Number(capacity);
  const numericPrice = Number(price_per_day);

  if (
    !Number.isInteger(numericCapacity) ||
    numericCapacity <= 0 ||
    !Number.isFinite(numericPrice) ||
    numericPrice < 0
  ) {
    return res.status(400).json({
      message: "Capacity must be a positive integer and price cannot be negative"
    });
  }

  const hall = await create({
    name: name.trim(),
    location: location.trim(),
    capacity: numericCapacity,
    price_per_day: numericPrice,
    description: description?.trim() || ""
  });

  res.status(201).json({
    message: "Hall created successfully",
    hall
  });
}

// Update hall
export async function updateHall(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid hall ID" });
  }

  const { name, location, capacity, price_per_day, description } = req.body;

  if (
    !name?.trim() ||
    !location?.trim() ||
    capacity === undefined ||
    price_per_day === undefined ||
    capacity === "" ||
    price_per_day === ""
  ) {
    return res.status(400).json({
      message: "Name, location, capacity and price are required"
    });
  }

  const numericCapacity = Number(capacity);
  const numericPrice = Number(price_per_day);

  if (
    !Number.isInteger(numericCapacity) ||
    numericCapacity <= 0 ||
    !Number.isFinite(numericPrice) ||
    numericPrice < 0
  ) {
    return res.status(400).json({
      message: "Capacity must be a positive integer and price cannot be negative"
    });
  }

  const hall = await update(id, {
    name: name.trim(),
    location: location.trim(),
    capacity: numericCapacity,
    price_per_day: numericPrice,
    description: description?.trim() || ""
  });

  if (!hall) {
    return res.status(404).json({ message: "Hall not found" });
  }

  res.json({
    message: "Hall updated successfully",
    hall
  });
}

// Delete hall
export async function deleteHall(req, res) {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: "Invalid hall ID" });
  }

  const hall = await remove(id);

  if (!hall) {
    return res.status(404).json({ message: "Hall not found" });
  }

  res.json({
    message: "Hall deleted successfully",
    hall
  });
}
