# StayNest — Mini PG Room Booking & Management System

Full-stack MERN application for browsing PG rooms, submitting bed booking requests, and managing rooms & approvals.

## Screenshots

### Admin Console — PG Rooms & Booking Requests

![Admin dashboard overview](./screenshots/admin-dashboard.png)

### Booking Requests — Approve / Reject Workflow

![Booking requests table](./screenshots/booking-requests.png)

### Room Inventory Management

![Room inventory table](./screenshots/room-inventory.png)

### Resident — My Bookings

![My bookings panel](./screenshots/my-bookings.png)

### Browse Available PG Rooms — Search & Filters

![Available PG rooms with filters](./screenshots/available-rooms-filters.png)

### Room Cards — Request a Booking

![Room cards with request booking button](./screenshots/room-cards.png)

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, React Router DOM, Axios, React Hook Form, React Hot Toast, Zustand, Lucide React
- **Backend:** Node.js, Express.js (ES Modules), Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `morgan`, `dotenv`
- **Database:** MongoDB

## Project Structure

```text
MINI_PG/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/seedData.js
│   │   ├── app.js
│   │   ├── seed.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/axios.js
    │   ├── components/
    │   ├── pages/
    │   ├── store/useAuthStore.js
    │   ├── App.jsx
    │   └── main.jsx
    ├── vite.config.js
    └── package.json
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run seed   # optional: resets & seeds demo users, rooms, and bookings
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Demo Credentials (Auto-seeded on first start)

- **Admin:** `admin@minipg.com` / `Admin@123`
- **Resident User:** `aarav@minipg.com` / `User@123`

## REST API Endpoints

- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/rooms` — Search (`search`), rent filter (`minRent`, `maxRent`), availability (`availableOnly`), and pagination (`page`, `limit`)
- `POST /api/rooms` — Create room (**Admin only**)
- `PUT /api/rooms/:id` — Update room (**Admin only**)
- `DELETE /api/rooms/:id` — Delete room (**Admin only**)
- `POST /api/bookings` — Submit booking request (blocked if `availableBeds === 0`)
- `GET /api/bookings/my` — View authenticated user's booking history
- `GET /api/bookings/:id` / `DELETE /api/bookings/:id` — View or cancel own booking (enforced via `checkBookingOwnership` middleware)
- `GET /api/bookings` — View all bookings (**Admin only**)
- `PATCH /api/bookings/:id/status` — Approve or reject booking using MongoDB transactions + atomic bed decrement (**Admin only**)
