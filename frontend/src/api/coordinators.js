import { api } from "./client";

export const getPendingCoordinators = () => api("/coordinators/pending");
export const approveCoordinator = (id) => api(`/coordinators/${id}/approve`, { method: "PATCH" });
export const rejectCoordinator = (id) => api(`/coordinators/${id}`, { method: "DELETE" });
