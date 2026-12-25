import { Router } from "express";
import { AppError } from "../utils/AppError.js";
import { authorize } from "../middleware/authMiddleware.js";
import * as Service from "../models/serviceModel.js";

const router = Router();

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError("Invalid service ID", 400);
  return id;
}

function readService(body) {
  const { name, category, price, per_guest } = body ?? {};
  const text = (value, max) => typeof value === "string" && value.trim() && value.trim().length <= max;
  if (!text(name, 80) || !text(category, 50)) {
    throw new AppError("Service name and category are required", 400);
  }
  if (price === "" || price == null || !(Number(price) >= 0 && Number(price) < 1e8)) {
    throw new AppError("Enter a valid price", 400);
  }
  return { name: name.trim(), category: category.trim(), price: Number(price), per_guest: per_guest === true };
}

function found(service) {
  if (!service) throw new AppError("Service not found", 404);
  return service;
}

router.get("/", async (req, res) => res.json(await Service.findAll()));

router.post("/", authorize("admin"), async (req, res) => {
  res.status(201).json(await Service.create(readService(req.body)));
});

router.put("/:id", authorize("admin"), async (req, res) => {
  res.json(found(await Service.update(parseId(req.params.id), readService(req.body))));
});

router.delete("/:id", authorize("admin"), async (req, res) => {
  found(await Service.remove(parseId(req.params.id)));
  res.json({ message: "Service deleted" });
});

export default router;
