import { api } from "./client";

export const getSaved = () => api("/saved");
export const saveHall = (id) => api(`/saved/${id}`, { method: "POST" });
export const unsaveHall = (id) => api(`/saved/${id}`, { method: "DELETE" });
