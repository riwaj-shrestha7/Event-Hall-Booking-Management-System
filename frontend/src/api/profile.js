import { api } from "./client";

export const uploadAvatar = (formData) => api("/profile/avatar", { method: "PUT", body: formData });
export const removeAvatar = () => api("/profile/avatar", { method: "DELETE" });