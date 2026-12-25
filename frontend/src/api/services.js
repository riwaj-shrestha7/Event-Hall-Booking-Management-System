import { api } from "./client";

export const getServices = () => api("/services");
export const createService = (data) => api("/services", { method: "POST", body: data });
export const updateService = (id, data) => api(`/services/${id}`, { method: "PUT", body: data });
export const deleteService = (id) => api(`/services/${id}`, { method: "DELETE" });
