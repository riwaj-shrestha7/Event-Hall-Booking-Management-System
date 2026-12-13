# Event-Hall-Booking-Management-System

## Account roles

Public registration creates customer accounts. Admin and Technician accounts
must be created separately from the backend directory with `npm run create-admin`
or `npm run create-technician`; both commands prompt for account details and hide
the password input. The login page requires selecting an account type, and the
backend checks that selection against the account's stored role before issuing
a token.