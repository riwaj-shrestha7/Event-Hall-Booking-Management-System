
export let halls = [
  {
    id: 1,
    name: "Grand Celebration Hall",
    location: "Kathmandu",
    capacity: 500,
    price: 50000,
    description: "Large hall suitable for weddings and events",
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    name: "Royal Banquet Hall",
    location: "Lalitpur",
    capacity: 300,
    price: 35000,
    description: "Modern banquet hall for parties and celebrations",
    createdAt: new Date().toISOString()
  },
  {
    id: 3,
    name: "Community Event Hall",
    location: "Bhaktapur",
    capacity: 150,
    price: 20000,
    description: "Affordable hall for meetings and small events",
    createdAt: new Date().toISOString()
  }
];

let nextId = 4;

export function generateId() {
  return nextId++;
}
