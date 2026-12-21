# Foodie – MERN Food Ordering & Delivery (local-first)

## Run
```bash
# terminal 1 – API (MongoDB must be running locally)
cd server && cp .env.example .env && npm install && npm run seed && npm run dev   # :5000

# terminal 2 – web app
cd client && npm install && npm run dev                                          # :5173
```
Open http://localhost:5173

| Role | Email | Password |
|---|---|---|
| Customer | demo@foodie.com | Demo@123 |
| Admin | admin@foodie.com | Admin@123 |

Coupons: `WELCOME50` (first order), `FLAT100` (above ₹599), `SAVE20` (above ₹299).
