# Event-Hall-Booking-Management-System

## Account roles

Public registration creates customer accounts. The single admin account is
created from `ADMIN_NAME`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backendB/.env`
with `npm run seed:admin` from the backend directory. Technicians are still
created with `npm run create-technician`. The login page accepts email and
password only. The backend reads the account's stored role and the frontend
redirects automatically based on that role.