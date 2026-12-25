const HOME = {
  admin: "/dashboard",
  technician: "/coordinator-dashboard",
  customer: "/dashboard",
};

export const homeFor = (role) => HOME[role] || "/";