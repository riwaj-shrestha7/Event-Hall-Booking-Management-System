import { api } from "./client";

export const getVenues = () => api("/venues");
export const createVenue = (data) => api("/venues", { method: "POST", body: data });
export const addVenuePhoto = (id, formData) => api(`/venues/${id}/photos`, { method: "POST", body: formData });
export const setVenueStatus = (id, status) => api(`/venues/${id}/status`, { method: "PATCH", body: { status } });
export const deleteVenue = (id) => api(`/venues/${id}`, { method: "DELETE" });