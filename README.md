MediFind

Find the exact medication you need, at a pharmacy near you.

Patient searches for a drug → sees which pharmacies have it → orders it → gets a pickup code → shows the code at the pharmacy and collects it.

That's it. That's the whole app for MVP.

Base URL: /v1
Stack: Node + Express + MongoDB + Joi
Modules: ES Modules only. No require().



Run it

npm install
cp .env.example .env
# fill in your MONGO_URI and JWT secrets in .env
npm run dev

Server runs at http://localhost:5000/v1

Tests:
npm test



Who does what

Person 1 — Auth + Database + Users
Person 2 — Medications
Person 3 — Pharmacies
Person 4 — Search
 Ishmail Abass Kamara— Orders + Docs + Testing



Auth

Login gives you two tokens. The access token dies after 15 minutes.

Send this on every protected request:
Authorization: Bearer <accessToken>

Get a 401? Call POST /v1/auth/refresh with your refresh token, get a new pair, retry once. Still failing? Go back to login.

Roles are uppercase, always: PATIENT / PHARMACY / ADMIN



How responses look

Success:
{
  "status": "success",
  "data": { "order": { "...": "..." } },
  "meta": { "timestamp": "...", "requestId": "..." }
}

Error:
{
  "status": "error",
  "error": { "code": 400, "type": "VALIDATION_ERROR", "message": "..." }
}

Frontend: read from data. Read errors from error.message. Save the requestId if something breaks — send it to us when you report a bug.



Endpoints

Auth
POST /v1/auth/register
POST /v1/auth/login
POST /v1/auth/refresh
POST /v1/auth/logout
POST /v1/auth/forgot-password
POST /v1/auth/reset-password
GET  /v1/users/me
PATCH /v1/users/me

Pharmacies
POST /v1/pharmacies
GET  /v1/pharmacies
GET  /v1/pharmacies/:id
PATCH /v1/pharmacies/:id

Medications
POST /v1/medications
GET  /v1/medications
GET  /v1/medications/:id
PATCH /v1/medications/:id
DELETE /v1/medications/:id

Note: it's Medication, not Drug. And medicationId, not drugId.

Search
GET /v1/search?medication=Paracetamol&city=Freetown&maxPrice=3000
GET /v1/search/pharmacies?city=Freetown
GET /v1/search/medications?pharmacyId=...

Orders
POST  /v1/orders
GET   /v1/orders
GET   /v1/orders/:id
PATCH /v1/orders/:id/status
PATCH /v1/orders/:id/cancel

Create an order like this:
{
  "prescriptionId": "rx_55401",
  "pharmacyId": "674a...",
  "deliveryAddressId": "12 Main Street, Freetown",
  "items": [
    { "medicationId": "674a...", "quantity": 2 }
  ],
  "note": "Please call on arrival"
}

You get back:
{
  "totalPrice": 5000,
  "pickupCode": "MF-8K2P9X",
  "status": "pending"
}



Orders — the rules

Don't send these. Backend makes them:
totalPrice, pickupCode, status, patientId

If you send them, you'll get a 400. That's on purpose.

Status flow:
pending → confirmed → ready → picked_up
   ↓          ↓          ↓
cancelled  cancelled  cancelled

picked_up and cancelled are the end. Nothing happens after them.

You can't skip steps. pending → picked_up will fail. You can't go backwards either.

Show the pickupCode big on screen after ordering. The patient needs it at the pharmacy.



What's NOT in MVP

No chat. No doctor profiles. No health profile. No file uploads. No certificates. No disputes. No notifications.

Those are V2. If someone asks for them, tell them V2.



If something breaks

Problem
Probably this
Cannot POST /v1/orders
Route not wired, or you used /api instead of /v1
Cast to ObjectId failed for "123"
You used a fake ID. Use a real _id from a create response
require is not defined
You used require. Use import
totalPrice is not allowed
You sent a field backend makes. Remove it
Cannot change status from pending to picked_up
You skipped a step. Go in order
401
Token expired. Refresh, retry once

Bug reports: send us endpoint + requestId + what you sent (no passwords, no tokens).



Team rules

/v1, not /api
New response format, not old { success: true }
Roles uppercase
Medication, not Drug
ES Modules only, imports end with .js
Never commit .env
Run npm test before Postman



Built by the MediFind team, 2026. MVP first, V2 later.
