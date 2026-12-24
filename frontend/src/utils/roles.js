const HOME = {
  admin: "/dashboard",
  technician: "/coordinator-dashboard",
  customer: "/book-hall",
};

export const homeFor = (role) => HOME[role] || "/";