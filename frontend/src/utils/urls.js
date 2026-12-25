export const uploadUrl = (path) => `/uploads/${path}`;
const FALLBACK =
  "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80";

export const hallPhoto = (hall) => (hall?.image_path ? uploadUrl(hall.image_path) : FALLBACK);