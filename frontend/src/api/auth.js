import { api } from "./client";

export const registerUser = (details) => api("/auth/register", { method: "POST", body: details });
export const loginUser = (credentials) => api("/auth/login", { method: "POST", body: credentials });
export const logoutUser = () => api("/auth/logout", { method: "POST" });
export const getCurrentUser = () => api("/auth/me");