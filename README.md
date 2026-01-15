# ReachInbox – Email Scheduler System

A production-grade **email scheduling and delivery system** inspired by ReachInbox, built with **Express, BullMQ, Redis, Prisma, PostgreSQL, and React**.

This system allows users to **schedule emails for future delivery**, handles **rate limiting & concurrency**, survives **server restarts**, and provides a **clean dashboard UI** for managing scheduled and sent emails.

---

##  Features

###  Backend

* Email scheduling via REST APIs
* Persistent job scheduling using **BullMQ + Redis**
* Email delivery using **Ethereal Email (SMTP)**
* Database persistence with **PostgreSQL + Prisma**
* Survives server restarts without losing jobs
* **Idempotent job processing** (no duplicate sends)
* Configurable:

  * Worker concurrency
  * Delay between emails
  * Hourly email rate limits
* Separate endpoints for:

  * Scheduled emails
  * Sent emails
* Multi-sender support (based on logged-in user email)

###  Frontend

* Built with **React + TypeScript + Tailwind CSS**
* **Google OAuth Login**
* Dashboard UI (based on provided Figma)
* Tabs:

  * Scheduled Emails
  * Sent Emails
* Compose Email:

  * Subject & body
  * CSV/TXT upload for recipients
  * Start time
  * Delay between emails
  * Hourly limit
* CSV parsing with live email count
* Loading states & empty states
* Persistent login across page refresh

---

##  Architecture Overview

```
Frontend (React)
   ↓ HTTP (REST APIs)
Backend (Express + Prisma)
   ↓
PostgreSQL (Email metadata)
   ↓
BullMQ (Redis-backed delayed jobs)
   ↓
Worker Process
   ↓
Ethereal SMTP (Email delivery)
```

### 🔹 Scheduling (No Cron Jobs)

* Emails are scheduled using **BullMQ delayed jobs**
* Each recipient = one job
* Job delay = `scheduledAt - currentTime`
* Jobs persist in Redis → survive restarts

### 🔹 Persistence & Restart Safety

* Email metadata stored in PostgreSQL
* Jobs stored in Redis
* Worker safely resumes processing after restart
* Job `jobId = emailId` ensures idempotency

### 🔹 Rate Limiting & Concurrency

* Worker concurrency configurable via env
* Minimum delay enforced using BullMQ limiter
* Hourly rate limits enforced per sender using Redis counters
* If limit is exceeded, jobs are rescheduled into the next available window

---

##  Project Structure

```
email-scheduling/
├── backend/
│   ├── src/
│   │   ├── config/          # env, redis, prisma
│   │   ├── modules/emails/  # controllers, routes, worker
│   │   ├── queues/          # BullMQ queue
│   │   ├── utils/           # smtp, rate limiter
│   │   └── server.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── .env
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/             # API calls
│   │   ├── auth/            # Google OAuth + AuthContext
│   │   ├── components/      # Header, Sidebar, etc.
│   │   ├── pages/           # Login, Dashboard, Compose, Scheduled, Sent
│   │   └── App.tsx
│   ├── .env
│   └── package.json
```

---

##  Environment Variables

### Backend (`backend/.env`)

```env
PORT=4000

DATABASE_URL=postgresql://user:password@localhost:5432/scheduler_db
REDIS_URL=redis://localhost:6379

WORKER_CONCURRENCY=5
MIN_DELAY_MS=2000
MAX_EMAILS_PER_HOUR=200

ETHEREAL_USER=your_ethereal_user
ETHEREAL_PASS=your_ethereal_pass
```

### Frontend (`frontend/.env`)

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

---

##  How to Run the Project

### 1 Start Redis

```bash
docker run -p 6379:6379 redis
```

---

### 2 Backend Setup

```bash
cd backend
npm install
npx prisma migrate dev
npm run dev
```

---

### 3 Start Worker

```bash
cd backend
npm run dev:worker
```

---

### 4 Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend will run at:

```
http://localhost:5173
```

Backend will run at:

```
http://localhost:4000
```

---

##  CSV Upload Format

The system supports **flexible CSV/TXT formats**.

### Recommended CSV

```csv
email
user1@gmail.com
user2@example.com
user3@company.com
```

### Also Supported

* Single column CSV
* Multi-column CSV (email extracted automatically)
* `.txt` files with one email per line

Invalid emails are automatically ignored.

---

##  Inspecting the Database

Use **Prisma Studio** to inspect scheduled and sent emails:

```bash
cd backend
npx prisma studio
```

Open:

```
http://localhost:5555
```

---

##  Demo Flow (Suggested)

1. Login with Google
2. Compose new email
3. Upload CSV
4. Schedule emails
5. View Scheduled Emails
6. Watch jobs execute
7. View Sent Emails
8. Show Prisma Studio
9. Restart backend → emails still send

---

## 📌 Assumptions & Trade-offs

* Authentication is handled client-side (Google OAuth)
* No backend session validation (acceptable for assignment)
* Email delivery uses Ethereal (fake SMTP)
* UI focuses on functionality over pixel-perfect styling

---

## 👤 Author

**Shivam Singh**
Built as part of ReachInbox Backend + Frontend Engineering Assignment

---
