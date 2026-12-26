import { Router } from "express";
import * as booking from "../controllers/bookingController.js";
import { authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authorize("admin", "customer", "technician"), booking.getBookings);
router.patch("/:id/setup", authorize("technician"), booking.completeSetup);
router.get("/:id", authorize("admin", "customer"), booking.getBookingById);
router.post("/", authorize("customer"), booking.createBooking);
router.put("/:id", authorize("customer"), booking.updateBooking);
router.patch("/:id/status", authorize("admin", "technician"), booking.updateBookingStatus);
router.delete("/:id", authorize("admin", "customer"), booking.deleteBooking);

export default router;
