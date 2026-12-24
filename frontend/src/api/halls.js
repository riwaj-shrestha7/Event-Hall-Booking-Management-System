import { api } from "./client";

export const getHalls = (query = "") => api(`/halls${query}`);
export const createHall = (data) => api("/halls", { method: "POST", body: data });
export const updateHall = (id, data) => api(`/halls/${id}`, { method: "PUT", body: data });
export const deleteHall = (id) => api(`/halls/${id}`, { method: "DELETE" });
export const uploadHallImage = (id, formData) =>
  api(`/halls/${id}/image`, { method: "PUT", body: formData });