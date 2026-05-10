# Unique Casual

> **Wear your story.** A premium men's clothing e-commerce platform for Unique Casual — flagship store at Sector 19, Airoli, Navi Mumbai.

A complete MERN-stack monorepo: dark-luxe React storefront + full admin dashboard, Node/Express API, MongoDB, Razorpay (UPI/Card/COD), Cloudinary uploads, JWT auth, and a designer-grade UI built with Tailwind + Framer Motion.

---

## Tech stack

| Area     | Choice |
|----------|--------|
| Frontend | React 18 + Vite, Tailwind CSS, Framer Motion, Zustand, React Router 6, Recharts, Lucide |
| Backend  | Node.js + Express (ESM), Mongoose (MongoDB), JWT, bcryptjs, Multer, Razorpay |
| Payments | Razorpay (UPI / Cards / Wallets) + Cash on Delivery |
| Uploads  | Cloudinary (with local fallback to `/server/uploads`) |
| Auth     | Email + password and Phone OTP (dev OTP returned in API response) |

---

## Project structure

```
unique-casual/
├── client/                 React + Vite storefront and admin
│   └── src/
│       ├── components/     Navbar, Footer, ProductCard, CartDrawer, Cursor, etc.
│       ├── layouts/        StoreLayout, AdminLayout
│       ├── pages/          Home, Shop, Product, Cart, Checkout, Account, ...
│       │   └── admin/      Dashboard, Products, Orders, Customers, Inventory, ...
│       ├── store/          Zustand stores: cart, wishlist, auth
│       └── utils/          api client, formatters
├── server/                 Express API
│   └── src/
│       ├── config/         Mongo connection
│       ├── models/         Product, Order, User, Coupon, Settings
│       ├── routes/         auth, products, orders, users, coupons, admin, upload, payment
│       ├── middleware/     auth, error handler
│       └── utils/seed.js   Demo data + admin user
├── .env.example            Copy to /server/.env
└── package.json            npm workspaces
```

---

## Quick start

### 1. Prerequisites
- **Node.js 18+**
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`, or a MongoDB Atlas connection string
- (Optional) Razorpay test keys, Cloudinary keys

### 2. Install
```bash
npm install
npm install --workspace server
npm install --workspace client
```
*Or simply* `npm run install:all`

### 3. Configure environment
A pre-configured `server/.env` is already included with sane local defaults. Edit it to add your Razorpay/Cloudinary keys when ready.

### 4. Seed sample data
```bash
npm run seed
```
This creates:
- **Admin** — `admin@uniquecasual.in` / `Admin@123`
- **Customer** — `aarav@example.com` / `Customer@123`
- 12 demo products, 3 coupons, store settings

### 5. Run dev (both servers)
```bash
npm run dev
```
- Storefront — http://localhost:5173
- Admin — http://localhost:5173/admin (login first at `/admin/login`)
- API — http://localhost:5000

The Vite dev server proxies `/api` and `/uploads` to the Express server.

---

## Customer-facing features

- **Home** — Parallax hero with letter-stagger animation, drag-scroll product carousel, animated collections grid, lifestyle Instagram grid, testimonials carousel, embedded Google Map of Sector 19 Airoli, animated newsletter signup
- **Shop** — Category routes, sidebar filters (category, size, color swatches, price range, sort), live search with suggestions
- **Product detail** — Image gallery with thumbnails, color swatches with image swap, size grid, qty selector, Add-to-Cart + Buy-Now CTAs, **360° Street View** of the actual store, pincode delivery checker, size guide modal, related products
- **Cart** — Both a slide-in drawer (accessible from any page) and a full cart page; coupon validation with toast feedback
- **Checkout** — Multi-step (Address → Payment → Confirmation) with progress indicator. UPI, Card, **COD** options. Razorpay flow when configured
- **Account** — Profile, orders with timeline tracker, addresses, wishlist, password change
- **Auth** — Email+password and **Phone OTP** (dev OTP echoed back)
- **About / Contact / Size Guide / Policies / 404**
- **Floating WhatsApp button** with pre-filled message to `+91 7738744275`
- **Mobile bottom tab bar** (Home, Shop, Cart, Wishlist, Account)
- **Custom animated gold cursor** with trail (desktop only)
- **PWA** — installable manifest, theme color, app icon
- **SEO** — Title, meta description, Open Graph tags
- **Skeleton loaders** instead of spinners
- **Toast notifications** for cart/auth/order actions

## Admin dashboard

`/admin` — protected. Features:

- **Dashboard** — KPIs (today's orders, 30-day revenue, products, customers), 30-day revenue line chart, low-stock alerts, recent orders table
- **Products** — Search, filter, full CRUD with image upload, color/size/variant management, tags, stock per size
- **Orders** — Filter by status / payment / date / order#, click into detail with timeline, status pipeline buttons (Pending → Confirmed → Packed → Shipped → Delivered), print invoice
- **Customers** — Order count + total spend per customer
- **Inventory** — Per-size stock editor with low-stock highlighting
- **Coupons** — Create flat ₹ or % coupons with min order, max discount, usage limit, expiry
- **Analytics** — Revenue & units by category (bar + pie), top selling products
- **Settings** — Store name, announcement bar text, free-delivery threshold, delivery charge, COD toggle

---

## Razorpay setup (optional)

1. Sign up at https://dashboard.razorpay.com — get test `Key ID` + `Key Secret`
2. Add to `server/.env`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxx
   RAZORPAY_KEY_SECRET=xxx
   ```
3. Restart the server. The checkout will now show the UPI/Card option as functional.

If keys are not present, COD still works fully and the UPI/Card buttons will show a friendly "not configured" message.

---

## Cloudinary uploads (optional)

Add the three `CLOUDINARY_*` env vars and product images upload to cloud. Without them, files save to `/server/uploads/` and are served via `/uploads/...`.

---

## Production build

```bash
npm run build         # builds the client to /client/dist
npm run start         # serves the API (you can put nginx/Caddy in front of /client/dist)
```

For a single-server deploy you can serve `client/dist` from Express by adding a static handler.

---

## Store info

- **Address** — Shop No C4, F260, Sector-19, Airoli, Navi Mumbai, Maharashtra 400708
- **Phone** — 07738744275
- **WhatsApp** — wa.me/918828155875
- **Hours** — Mon – Sun, 11:00 AM – 10:00 PM

---

Made with ❤ in Airoli, Navi Mumbai.
