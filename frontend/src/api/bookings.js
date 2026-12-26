import { api } from "./client";

export const getBookings = () => api("/bookings");
export const createBooking = (data) => api("/bookings", { method: "POST", body: data });
export const updateBooking = (id, data) => api(`/bookings/${id}`, { method: "PUT", body: data });
export const setBookingStatus = (id, status) =>
  api(`/bookings/${id}/status`, { method: "PATCH", body: { status } });
export const completeSetup = (id) => api(`/bookings/${id}/setup`, { method: "PATCH" });
export const deleteBooking = (id) => api(`/bookings/${id}`, { method: "DELETE" });
