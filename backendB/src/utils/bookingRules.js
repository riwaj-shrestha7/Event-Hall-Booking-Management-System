export const SERVICES = {
  catering: { price: 900, perGuest: true },
  stage: { price: 15000 },
  sound: { price: 8000 },
};

// "11:00 AM - 4:00 PM" -> [660, 960] minutes, or null if not readable
export function parseSlot(slot) {
  const match = /^(\d{1,2}):(\d{2}) (AM|PM) - (\d{1,2}):(\d{2}) (AM|PM)$/.exec(slot);
  if (!match) return null;
  const minutes = (hour, minute, half) =>
    ((Number(hour) % 12) + (half === "PM" ? 12 : 0)) * 60 + Number(minute);
  return [minutes(match[1], match[2], match[3]), minutes(match[4], match[5], match[6])];
}

export function calculateTotal(hallPrice, guests, services) {
  return services.reduce((sum, key) => {
    const { price, perGuest } = SERVICES[key];
    return sum + price * (perGuest ? guests : 1);
  }, Number(hallPrice));
}
