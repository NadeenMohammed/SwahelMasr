# Sawahel Masr | سواحل مصر

Full-stack, bilingual (**Arabic RTL** & **English LTR**) Egyptian travel agency platform built with **React + Vite + Bootstrap 5**, **Node.js + Express** (Vercel Serverless-compatible), **MySQL + Prisma ORM**, **Vercel Blob**, and **Nodemailer SMTP**.

- **Public Website Brand:** `Sawahel Masr | سواحل مصر`
- **Admin Dashboard:** `Sawahel Masr Admin` (`/admin`)
- **Admin Login URL:** `/login-admin`

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router 6, Bootstrap 5, Bootstrap Icons, custom editorial CSS (`client/src/styles/theme.css`)
- **Backend:** Node.js + Express 4 wrapped as a Vercel Serverless Function (`api/index.js`)
- **Database & ORM:** MySQL + Prisma (`prisma/schema.prisma`)
- **Auth & Security:** JWT (`httpOnly` cookie + Bearer support), `bcryptjs` password hashing, `helmet`, `cors`, `express-rate-limit`, `zod` validation
- **Storage:** Vercel Blob (`BLOB_READ_WRITE_TOKEN`) with MIME & 5MB size validation
- **Email:** Nodemailer SMTP with bilingual HTML booking acknowledgment & admin alert templates

---

## Project Structure

```text
sawahel-masr/
├── api/index.js            # Vercel Serverless Function entry
├── prisma/
│   ├── schema.prisma       # MySQL relational schema (14 models)
│   └── seed.js             # Idempotent seed (Admin, 7 destinations, 7 categories, 12 Egypt tours, blog, FAQs, reviews)
├── server/
│   ├── app.js              # Express app (local & serverless)
│   ├── index.js            # Local API server
│   ├── controllers/        # auth, public, admin
│   ├── middleware/         # auth, errorHandler, rateLimit
│   ├── routes/             # authRoutes, publicRoutes, adminRoutes
│   ├── services/           # emailService, storageService
│   └── utils/              # prisma, validators, helpers
├── client/                 # React + Vite + Bootstrap 5 app
│   └── src/
│       ├── components/     # BrandLogo, Navbar, Footer, TourCard, DestinationCard, ImageUploader, UiStates
│       ├── context/        # LanguageContext (AR RTL / EN LTR), AuthContext, SiteSettingsContext, ToastContext
│       ├── layouts/        # PublicLayout, AdminLayout
│       ├── pages/          # Public pages + /admin/* dashboard pages
│       ├── services/       # api.js
│       └── styles/         # theme.css
├── vercel.json
├── .env.example
└── package.json
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your MySQL `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optional `BLOB_READ_WRITE_TOKEN` / SMTP credentials.

3. **Generate Prisma client, push schema, and seed the database:**
   ```bash
   npm run prisma:generate
   npm run prisma:push
   npm run prisma:seed
   ```

4. **Run locally (two terminals):**
   ```bash
   # Terminal 1 — API (port 5000)
   npm run dev

   # Terminal 2 — React client (port 5173, proxies /api to :5000)
   npm run dev:client
   ```

5. **Open in browser:**
   - Public website: `http://localhost:5173`
   - Admin login: `http://localhost:5173/login-admin`

---

## Deploying to Vercel

1. Push the `sawahel-masr` folder to GitHub.
2. Import the repository into Vercel (Root Directory: `.` or `sawahel-masr` if inside a monorepo).
3. Add the environment variables from `.env.example` in **Vercel Project Settings → Environment Variables**.
4. Ensure your MySQL database is reachable from Vercel and run:
   ```bash
   npx prisma db push
   npm run prisma:seed
   ```
5. Deploy! `vercel.json` builds `client/dist`, routes `/api/*` to `api/index.js`, and serves the SPA fallback for all public & `/admin` routes.

---

## Important Notes

- **Booking Request System:** Submitting a booking creates a real MySQL record with a unique `SM-YYYYMMDD-XXXX` reference and `PENDING` status. No online payments are charged and no reservations are auto-confirmed.
- **Demo Availability:** Seeded sample dates are flagged with `isDemoAvailability: true` until verified by Sawahel Masr staff.
- **Zero Hardcoded Credentials:** Admin credentials are created via `prisma/seed.js` from environment variables only.
