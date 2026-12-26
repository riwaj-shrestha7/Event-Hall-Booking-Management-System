export const today = () => new Date().toLocaleDateString("en-CA");

export const shortDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function eventStatus(booking) {
  if (booking.status === "pending") return ["Awaiting approval", "conflict"];
  return booking.setup_done ? ["Ready", "approved"] : ["Setup pending", ""];
}
