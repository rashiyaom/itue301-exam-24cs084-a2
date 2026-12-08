# MediSlot Clinic Appointment Booking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set B)  
**Tech Stack:** React (Vite) · Express.js · MongoDB with Mongoose · JWT · bcrypt · node-cache · Node.js `EventEmitter`

---

## 1. Project Structure

```text
├── backend/
│   ├── config/          # MongoDB connection (db.js)
│   ├── controllers/     # Route business logic
│   ├── data/            # Seed script (seed.js)
│   ├── events/          # Custom EventEmitter (appointmentEvents.js)
│   ├── listeners/       # Async SMS reminder listener (reminderListener.js)
│   ├── middleware/      # requestLogger, authGuard, authorize, validateAppointment, errorHandler
│   ├── models/          # Mongoose schemas: User, Doctor, Appointment
│   ├── routes/          # Express v1 routers
│   ├── utils/           # node-cache instance (cache.js)
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/  # AppointmentCard, NavBar, ProtectedRoute
    │   ├── context/     # AuthContext
    │   ├── pages/       # LoginPage, BookAppointmentPage, MyAppointmentsPage, DoctorPanel
    │   └── services/    # API fetch helper
    └── .env.example
```

---

## 2. MongoDB Setup

1. Create a MongoDB Atlas cluster (or run local MongoDB) and obtain your connection string.
2. Ensure your current IP address is whitelisted in **MongoDB Atlas → Network Access**.
3. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
4. Seed the database with 4 doctors (including 1 unavailable doctor) and sample accounts:
   ```bash
   cd backend
   npm run seed
   ```
   - Sample Doctor: `doctor@medislot.com` / `Doctor@123`
   - Sample Patient: `patient@medislot.com` / `Patient@123`

---

## 3. Run Instructions

### Backend
```bash
cd backend
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, PORT
npm install
npm start              # or: node server.js
```
The API runs on `http://localhost:5000` (or your configured `PORT`).

### Frontend
```bash
cd frontend
cp .env.example .env   # set VITE_API_URL=http://localhost:5000
npm install
npm run dev
```
For production build:
```bash
cd frontend
npm run build
```

---

## 4. Richardson Maturity Model (Task 3)

This API reaches **Level 2** of the Richardson Maturity Model.  
It exposes distinct resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing HATEOAS hypermedia controls (Level 3).

---

## 5. Lazy Loading Bundle Size (Task 2)

| Build Configuration | Main JS Bundle Size |
| :--- | :--- |
| Before lazy loading | Baseline single-bundle build |
| After lazy loading (`React.lazy`) | `180.60 kB` (`58.63 kB` gzip) + separate `DoctorPanel` chunk (`4.93 kB`) |

---

## 6. Cache Response-Time Evidence (Task 5b)

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| 1 | 159.73 ms | 2.37 ms |
| 2 | 77.00 ms | 4.33 ms |
| 3 | 126.72 ms | 2.20 ms |
| **Average** | **121.15 ms** | **2.97 ms** |

*Interpretation:* Cache hits (`X-Cache: HIT`) are served directly from in-memory `node-cache` without a MongoDB network round-trip, significantly reducing response latency compared to `X-Cache: MISS`.

---

## 7. Scaling Analysis (Task 5d)

When running 3 backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (invalidating on one instance leaves stale data on the other two), the in-process `EventEmitter` only triggers listeners on the instance handling the request (losing or duplicating background state), and the application-level `findOne` slot-clash check suffers from race conditions where two instances simultaneously read no clash and both insert bookings for the same slot. To preserve stateless service design, replace `node-cache` with a shared external cache like **Redis**, replace the in-process `EventEmitter` with a distributed message broker/queue (e.g., **RabbitMQ**, **BullMQ**, or **Kafka**), and enforce slot uniqueness at the database layer using a **MongoDB partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `status !== 'cancelled'`.

---

## 8. Screenshots & Verification Evidence

### Role-Based Login & Doctor Panel
![Doctor Login](docs/Screenshot%20submission/evidence_doctor_login.png)
![Doctor Panel](docs/Screenshot%20submission/evidence_doctor_panel.png)

### Patient Booking & My Appointments
![Book Appointment](docs/Screenshot%20submission/Screenshot%202026-12-08%20at%202.00.38%E2%80%AFPM.png)
![My Appointments](docs/Screenshot%20submission/Screenshot%202026-12-08%20at%202.01.10%E2%80%AFPM.png)

### Vite Lazy-Loading Build Output
![Vite Build Chunk](docs/Screenshot%20submission/evidence_4_vite_build_chunk.png)

### API, Caching & Event-Driven Reminder Evidence
![POST 201](docs/Screenshot%20submission/evidence_2_post_201.png)
![POST 409](docs/Screenshot%20submission/evidence_3_post_409.png)
![X-Cache Headers](docs/Screenshot%20submission/evidence_5_xcache_headers.png)
![Reminder Console](docs/Screenshot%20submission/evidence_6_reminder_console.png)

### MongoDB Atlas Collections
![Atlas Doctor](docs/Screenshot%20submission/Screenshot%202026-12-08%20at%202.02.19%E2%80%AFPM.png)

