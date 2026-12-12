
import { halls, generateId } from "../data/hallData.js";

// Get all halls or filter by location
export function getHalls(req, res) {
  const { location } = req.query;

  if (location) {
    const filtered = halls.filter(
      (hall) =>
        hall.location.toLowerCase().includes(location.toLowerCase())
    );

    return res.json(filtered);
  }

  res.json(halls);
}

// Get a single hall by ID
export function getHallById(req, res) {
  const id = Number(req.params.id);

  const hall = halls.find((h) => h.id === id);

  if (!hall) {
    return res.status(404).json({ message: "Hall not found" });
  }

  res.json(hall);
}

// Create a new hall
export function createHall(req, res) {
  const { name, location, capacity, price, description } = req.body;

  if (!name || !location || !capacity || !price) {
    return res.status(400).json({
      message: "Name, location, capacity and price are required"
    });
  }

  if (Number(capacity) <= 0 || Number(price) <= 0) {
    return res.status(400).json({
      message: "Capacity and price must be greater than zero"
    });
  }

  const newHall = {
    id: generateId(),
    name: name.trim(),
    location: location.trim(),
    capacity: Number(capacity),
    price: Number(price),
    description: description || "",
    createdAt: new Date().toISOString()
  };

  halls.push(newHall);

  res.status(201).json({
    message: "Hall created successfully",
    hall: newHall
  });
}

// Update hall details
export function updateHall(req, res) {
  const id = Number(req.params.id);

  const { name, location, capacity, price, description } = req.body;

  const hall = halls.find((h) => h.id === id);

  if (!hall) {
    return res.status(404).json({ message: "Hall not found" });
  }

  if (!name || !location || !capacity || !price) {
    return res.status(400).json({
      message: "Name, location, capacity and price are required"
    });
  }

  if (Number(capacity) <= 0 || Number(price) <= 0) {
    return res.status(400).json({
      message: "Capacity and price must be greater than zero"
    });
  }

  hall.name = name.trim();
  hall.location = location.trim();
  hall.capacity = Number(capacity);
  hall.price = Number(price);
  hall.description = description || "";

  res.json({
    message: "Hall updated successfully",
    hall
  });
}

// Delete a hall
export function deleteHall(req, res) {
  const id = Number(req.params.id);

  const index = halls.findIndex((h) => h.id === id);

  if (index === -1) {
    return res.status(404).json({ message: "Hall not found" });
  }

  const removed = halls.splice(index, 1)[0];

  res.json({
    message: "Hall deleted successfully",
    hall: removed
  });
}
