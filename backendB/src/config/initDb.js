import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable } from "../models/userModel.js";
import { createHallsTable } from "../models/hallModel.js";

import { createBookingsTable } from "../models/bookingModel.js";

import { createSavedTable } from "../models/savedModel.js";

import { createServicesTable } from "../models/serviceModel.js";

import { createVenuesTable } from "../models/venueModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createHallsTable();
  await createBookingsTable();
  await createSavedTable();
  await createVenuesTable();
  await createServicesTable();
}