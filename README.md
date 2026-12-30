# Baithak Restaurant — Menu and Ordering System

A complete MERN final project: customers order from their table using an online menu, and the kitchen updates each order from **Pending → Preparing → Ready → Served**. Payment is **not** part of this project — the customer pays at the counter.

**Live links (add after deployment):**
- Frontend (Vercel): _paste your Vercel link here_
- Backend (Render): _paste your Render link here_

> **Demo note:** Render's free service sleeps after about 15 minutes without visitors. Open your live link a few minutes before your demo so the backend wakes up.

## Test accounts (for the examiner)

Created by running the seed command once (`npm run seed` in `backend/`). Dummy data only.

| Role | Email | Password |
|---|---|---|
| Staff | `staff@example.com` | `Staff1234` |
| Customer | `customer@example.com` | `Customer1234` |

> Change these passwords before using the project anywhere real. Never sign up with a password you use anywhere else.

## Features

**Customer / visitor**
- Menu grouped by category with photo, description and price; search, category filter and price sort
- Unavailable dishes are shown but cannot be added to the cart or ordered
- Cart with quantity +/−, remove item, subtotal/total; cart is kept in `localStorage` and survives a page refresh
- Visitor can browse and fill the cart, but must log in to place an order
- Place an order with a table number and receive a unique order number (e.g. `ORD-20261230-483920`)
- Track only your own orders, with a 4-step status progress bar (auto-refreshes every 10 seconds)

**Staff**
- Kitchen Dashboard: all active orders (order number, customer name, table, dishes, quantities, total, status), **auto-refresh every 10 seconds**
- Update order status one step forward only (invalid jumps are rejected by the server)
- Manage Menu: add, edit and delete dishes (delete always asks for confirmation), mark dishes unavailable
- Dish photo by image URL, or direct upload to **Cloudinary** when its keys are configured (only the image URL is stored in MongoDB)
- Daily sales cards: today's total orders (all), served orders, and today's sales money (**Served orders only**)

**Accounts and security**
- Signup (name, email, password, confirm password), login, logout in the navbar next to the user's name
- Passwords hashed with bcrypt (`bcryptjs`), minimum 8 characters, never returned in any API response
- JWT token saved in `localStorage`, sent in the `Authorization` header; Express middleware verifies it before every protected route; tokens expire (default 7 days) and the JWT secret lives only in `.env`
- Same email cannot sign up twice; wrong email and wrong password give the same message: _"Invalid email or password"_
- Signup **always creates a customer**. Staff accounts are created by signing up normally, then changing `role` to `staff` in MongoDB (or by running the seed)
- The user's ID and role always come from the verified token + database, never from the form
- **The server calculates the order total from database prices — never from the price React sends.** Each order saves a price snapshot, so old orders stay correct when menu prices change
- An order cannot be empty and cannot contain an unavailable dish
- Customers can only access their own orders; staff-only routes are protected on the backend (hiding a button in React is not enough)
- Validation in React **and** again in Express; bad requests get a clear error message, not a crash
- Loading, error and empty states wherever data is fetched; rate limiting on auth endpoints; CORS restricted to the frontend URL

## Tech stack

- **Frontend:** React + React Router + Tailwind CSS + Axios (Context API for auth/cart state), deployed on **Vercel**
- **Backend:** Node.js + Express REST API, JWT + bcrypt, deployed on **Render**
- **Database:** MongoDB + Mongoose (**MongoDB Atlas**)
- **Images:** Cloudinary (URLs stored in MongoDB; Render's free filesystem loses uploaded files on restart/redeploy/sleep)

## Project structure

```
restaurant-menu-ordering/
├── backend/
│   ├── config/db.js          # MongoDB connection
│   ├── models/               # User, MenuItem, Order (Mongoose schemas)
│   ├── middleware/           # auth (JWT + staffOnly), error handling
│   ├── controllers/          # auth, menu, order/kitchen/sales logic
│   ├── routes/               # authRoutes, menuRoutes, orderRoutes
│   ├── utils/token.js
│   ├── seed.js               # dummy menu + test accounts
│   ├── server.js
│   └── .env.example
└── frontend/
    └── src/
        ├── api/client.js     # Axios + JWT header
        ├── context/          # AuthContext, CartContext (localStorage)
        ├── components/       # Navbar, shared UI states
        └── pages/            # Menu, Cart, Track, Kitchen, ManageMenu, Login, Signup
```

## Database design

**users** — `name`, `email` (unique, lowercase), `password` (bcrypt hash, never selected/returned by default), `role` (`customer` | `staff`), timestamps.

**menuitems** — `name`, `description`, `price`, `category` (indexed; dishes are grouped by it), `imageUrl`, `isAvailable`, timestamps.

**orders** — `orderNumber` (unique, indexed), `userId` (the customer, indexed), `tableNumber` (1–50), `items` (list of `menuItemId`, dish `name`, snapshot `price`, `quantity`), `total` (calculated by the server), `status` (`Pending` | `Preparing` | `Ready` | `Served`, indexed), `createdAt` (indexed, used for daily sales).

## API documentation

Base URL: `http://localhost:5000/api` locally. Protected routes need header `Authorization: Bearer <token>`.

| Method | URL | Auth | Role | Body | Response |
|---|---|---|---|---|---|
| POST | `/auth/signup` | No | — | `{name, email, password, confirmPassword}` | `201 {token, user}` · `400` validation · `409` duplicate email |
| POST | `/auth/login` | No | — | `{email, password}` | `{token, user}` · `401 Invalid email or password` |
| GET | `/auth/me` | Yes | Any | — | `{user}` |
| GET | `/menu` | No | — | — | `{items}` sorted by category/name |
| GET | `/menu/categories` | No | — | — | `{categories}` |
| POST | `/menu` | Yes | Staff | `{name, description, price, category, imageUrl, isAvailable}` | `201 {item}` |
| PUT | `/menu/:id` | Yes | Staff | same as POST | `{item}` · `404` |
| DELETE | `/menu/:id` | Yes | Staff | — | `{message}` · `404` |
| POST | `/menu/upload` | Yes | Staff | multipart `image` file (max 3 MB) | `{imageUrl}` · `501` if Cloudinary not configured |
| POST | `/orders` | Yes | Customer | `{tableNumber, items:[{menuItemId, quantity}]}` — prices are ignored | `201 {order}` · `400` empty/unavailable/bad table |
| GET | `/orders/my` | Yes | Customer | — | `{orders}` (own orders only) |
| GET | `/orders/kitchen` | Yes | Staff | — | `{orders}` active (not Served), oldest first |
| GET | `/orders/sales/today` | Yes | Staff | — | `{todayOrders, servedOrders, totalSales}` |
| GET | `/orders/:id` | Yes | Owner or Staff | — | `{order}` · `403` if another customer's |
| PATCH | `/orders/:id/status` | Yes | Staff | `{status}` next step only | `{order}` · `400` invalid transition |
| GET | `/health` | No | — | — | `{ok:true}` |

The cart itself lives in the browser (`localStorage`), so there is no cart API; the server re-checks every dish, availability and price when the order is placed.

## Run locally

**1. Backend**
```bash
cd backend
npm install
cp .env.example .env     # then fill MONGO_URI and JWT_SECRET
npm run seed             # dummy menu + test accounts (run once)
npm run dev              # http://localhost:5000
```

**2. Frontend** (new terminal)
```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000/api
npm run dev              # http://localhost:5173
```

Environment variables (see `backend/.env.example`): `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (frontend URL(s), comma-separated for CORS), optional `AUTO_SEED` (first-deploy dummy data, see Deployment step 6), and optional `CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET`. **Never commit a real `.env` file.**

## Deployment

1. **MongoDB Atlas:** create a free cluster → Database Access: create a database user → Network Access: allow `0.0.0.0/0` (so Render can connect) → copy the connection string into `MONGO_URI`.
2. **GitHub:** push this folder (`.gitignore` already excludes `.env` and `node_modules`). Commit regularly as you build, not once at the end.
3. **Render (backend):** New Web Service → connect the repo → Root Directory `backend`, Build `npm install`, Start `npm start` → add the environment variables above (`CLIENT_URL` = your Vercel URL once you have it).
4. **Vercel (frontend):** Import the repo → Root Directory `frontend` → Framework: Vite → environment variable `VITE_API_URL=https://YOUR-RENDER-URL/api`.
5. After Vercel gives you the frontend URL, set it as `CLIENT_URL` on Render and redeploy the backend.
6. Fill the dummy menu + test accounts, either way: run `npm run seed` locally with the Atlas `MONGO_URI` in `backend/.env`, **or** (no computer/terminal needed) add `AUTO_SEED=true` to Render's environment variables — on first start with an empty menu the backend seeds itself, and later restarts never overwrite staff edits. Remove `AUTO_SEED` after the demo data is in.
7. **Cloudinary (optional):** create a free account → copy Cloud Name, API Key and API Secret into Render's environment variables to enable staff photo uploads. Without it, staff can paste image URLs.

## Screenshots

_Add screenshots here before submission (Menu, Cart, Track Order, Kitchen Dashboard, Manage Menu)._

## Testing checklist

- [ ] Signup, login, logout; duplicate email rejected; password under 8 characters rejected
- [ ] Wrong email/password shows one generic message; visitor opening a protected page is sent to Login
- [ ] Customer cannot open Kitchen/Manage Menu (frontend redirect **and** backend `403`)
- [ ] Menu grouped by category; search/filter/sort work; unavailable dish cannot be added or ordered
- [ ] Cart quantity +/−, remove, totals; cart still there after page refresh
- [ ] Order placed → unique order number; total matches database prices even if the request is tampered with
- [ ] Empty order and unavailable dish rejected by the server; table number outside 1–50 rejected
- [ ] Status moves Pending → Preparing → Ready → Served; skipping a step is rejected
- [ ] Customer sees only their own orders; another customer's order returns `403`
- [ ] Kitchen dashboard auto-refreshes every 10 seconds; daily sales count all of today's orders, money from Served only
- [ ] Staff menu add/edit/delete (delete asks first); image URL and Cloudinary upload
- [ ] Mobile, tablet and desktop layouts; loading, error and empty states
- [ ] Live frontend and backend links work; `.env` is not on GitHub

## Notes / decisions

- Daily sales rule is explicit: **order count = all orders placed today; sales money = Served orders only** (no double counting; day boundaries are server-local midnight to midnight).
- Categories are stored on each dish (no separate category collection) — simple and enough for this project; the category list is derived from the dishes.
- Order status can only move forward; there is no cancel status in the assignment, so none was added.
- Passwords are hashed with `bcryptjs` (pure-JavaScript bcrypt) so installs never fail on native builds.
