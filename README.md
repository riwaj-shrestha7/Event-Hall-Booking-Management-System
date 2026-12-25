# Event-Hall-Booking-Management-System

## Account roles

Public registration creates customer accounts. The single admin account is
created from `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backendB/.env`
with `npm run seed:admin` from the backend directory. Technicians are still
created with `npm run create-technician`. The login page accepts email and
password only. The backend reads the account's stored role and the frontend
redirects automatically based on that role.

## Sprint 5

- Booking CRUD for customers and admin
- Profile pictures (required for customers and coordinators) and hall photo uploads
- Services CRUD, saved halls, notifications and a payment list
- API tests: import `postman/HallMate.postman_collection.json`, set `adminEmail` and `adminPassword`, and pick an image for the two upload requests
