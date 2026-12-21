# Maison Étre API

Express 5 + Supabase (Postgres). The API talks to the database **as the signed-in user** (their JWT + the anon key),
so Row Level Security stays in charge. It never uses the service-role key.

## Run it
```bash
npm install
cp .env.example .env     # fill in SUPABASE_URL and SUPABASE_ANON_KEY
npm run dev              # http://localhost:4000/api/health
```
Run the SQL in `supabase/` first, in order: 01 schema, 02 security, 03 seed (optional), 05 orders and admin tools.

## Structure
```
src/
  server.js            starts the server
  app.js               middleware stack + routes
  config/              env validation, Supabase clients, constants
  routes/              URL -> middleware -> controller
  controllers/         read req, call a service, send res
  services/            all database logic
  validators/          zod schemas for params, query, body
  middleware/          auth, validate, rate limit, error handler
  utils/               ApiError, DB error mapping, row -> JSON mappers
```

## Get a test token
Create a user in Supabase (Authentication -> Users -> Add user, tick "Auto Confirm"), then:
```bash
curl -s -X POST "$SUPABASE_URL/auth/v1/token?grant_type=password" \
  -H "apikey: $SUPABASE_ANON_KEY" -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"your-password"}'
```
Copy `access_token` from the response. Make a user an admin in the SQL editor:
`update public.profiles set role='admin' where id = (select id from auth.users where email='you@example.com');`

## Response format
Success: `{ "data": ... }` (lists add `"meta": { page, limit, total, totalPages }`).
Error: `{ "error": { "message": "...", "details": [{ "field": "body.size", "message": "..." }] } }`.

## Orders and admin (Cash on Delivery)
- `POST /orders { addressId }` builds the order inside the database from the saved cart and the current prices and stock.
  The browser never sends prices. An address needs a phone number. Prices, stock, size and colour are checked again at that moment.
- Order status: `pending -> processing -> shipped -> delivered`; `cancelled` is possible until delivery and puts stock back.
  Customers may cancel their own order only while it is `pending` (`POST /orders/:id/cancel`).
  Marking an order `delivered` records the cash as collected.
- Admin: `GET /admin/dashboard`, `GET /admin/orders`, `GET /admin/orders/:id`, `PATCH /admin/orders/:id/status`,
  `POST /admin/products/:id/stock { delta }`, `DELETE /admin/products/:id?permanent=true`.
- Status changes and stock adjustments are SQL functions that check the admin role themselves, so calling the database directly
  with a customer token fails the same way.

## Deploying (Render)
Root directory `backend`, build `npm install`, start `npm start`, health check `/api/health`.
Set `NODE_ENV=production`, `TRUST_PROXY=1`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `CORS_ORIGINS` (your Vercel URL).
A ready-made `render.yaml` is provided next to this project.
