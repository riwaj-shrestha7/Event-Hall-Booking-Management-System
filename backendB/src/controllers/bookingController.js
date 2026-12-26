import { findAll as findServices } from "../models/serviceModel.js";
import { parseSlot, calculateTotal } from "../utils/bookingRules.js";
import { AppError } from "../utils/AppError.js";
import * as Booking from "../models/bookingModel.js";
import { findById as findHall } from "../models/hallModel.js";

function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new AppError("Invalid ID", 400);
  return id;
}

async function readBooking(body, hallId, current) {
  const { event_date, time_slot, guests } = body ?? {};
  const date = new Date(`${event_date}T00:00:00Z`);
  const today = new Date().toLocaleDateString("en-CA");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(event_date) || Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== event_date || event_date < today) {
    throw new AppError("Choose a valid date that is today or later", 400);
  }
  if (typeof time_slot !== "string" || !time_slot.trim() || time_slot.length > 50) {
    throw new AppError("Choose a time slot", 400);
  }
  const hall = await findHall(hallId);
  if (!hall || !hall.is_active) throw new AppError("Hall not found", 404);
  const count = Number(guests);
  if (!Number.isInteger(count) || count < 1 || count > hall.capacity) {
    throw new AppError(`Guests must be between 1 and ${hall.capacity}`, 400);
  }
  const slot = parseSlot(time_slot.trim());
  if (!slot || slot[1] <= slot[0]) {
    throw new AppError("Time must look like 11:00 AM - 4:00 PM and end after it starts", 400);
  }
  const taken = await Booking.findSlots(hall.id, event_date, current?.id ?? 0);
  const clash = taken.map(parseSlot).some((other) => other && slot[0] < other[1] && other[0] < slot[1]);
  if (clash) throw new AppError("The hall is already booked at that time", 409);

  const eventType = body.event_type ?? current?.event_type ?? "Other";
  if (typeof eventType !== "string" || eventType.length > 40) {
    throw new AppError("Invalid event type", 400);
  }
  const chosen = body.services ?? current?.services ?? [];
  if (!Array.isArray(chosen)) throw new AppError("Invalid service", 400);
  const available = await findServices();
  const selected = available.filter((service) => chosen.includes(service.code));
  if (body.services && selected.length !== new Set(chosen).size) {
    throw new AppError("Invalid service", 400);
  }
  const services = selected.map((service) => service.code);

  return {
    hall_id: hall.id, event_date, time_slot: time_slot.trim(), guests: count,
    event_type: eventType, services, total: calculateTotal(hall.price_per_day, count, selected),
  };
}

async function ownBooking(req) {
  const booking = await Booking.findById(parseId(req.params.id));
  const allowed = booking && (req.user.role === "admin" || booking.user_id === req.user.id);
  if (!allowed) throw new AppError("Booking not found", 404);
  return booking;
}

export async function getBookings(req, res) {
  res.json(await Booking.findAll(req.user.role === "customer" ? req.user.id : null));
}

export async function getBookingById(req, res) {
  res.json(await ownBooking(req));
}

export async function createBooking(req, res) {
  if (!req.user.avatar_path) {
    throw new AppError("Upload a profile picture before booking", 403);
  }
  const data = await readBooking(req.body, parseId(req.body?.hall_id));
  res.status(201).json(await Booking.create(req.user.id, data));
}

export async function updateBooking(req, res) {
  const booking = await ownBooking(req);
  const data = await readBooking(req.body, booking.hall_id, booking);
  res.json(await Booking.update(booking.id, data));
}

export async function updateBookingStatus(req, res) {
  const { status } = req.body ?? {};
  if (!["pending", "approved", "rejected"].includes(status)) {
    throw new AppError("Invalid status", 400);
  }
  const booking = await Booking.findById(parseId(req.params.id));
  if (!booking) throw new AppError("Booking not found", 404);
  // A coordinator may only confirm or reject a request that is still pending
  if (req.user.role === "technician" && (booking.status !== "pending" || status === "pending")) {
    throw new AppError("Only pending requests can be confirmed or rejected", 403);
  }
  res.json(await Booking.setStatus(booking.id, status));
}

export async function deleteBooking(req, res) {
  const booking = await ownBooking(req);
  await Booking.remove(booking.id);
  res.json({ message: "Booking deleted" });
}

export async function completeSetup(req, res) {
  const booking = await Booking.findById(parseId(req.params.id));
  if (!booking) throw new AppError("Booking not found", 404);
  if (booking.status !== "approved") {
    throw new AppError("Only approved bookings can be set up", 400);
  }
  res.json(await Booking.markSetupDone(booking.id));
}
