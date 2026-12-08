# SwiftParcel Courier Booking & Tracking System

**Course:** ITUE301 — Advanced Web Development Frameworks  
**Stack:** React (Vite) + Express.js + MongoDB (Mongoose)

---

## Project Structure

```text
Exam/
├── frontend/          # React + Vite client (Tasks 1 & 2)
├── backend/           # Express + Mongoose API (Tasks 3, 4 & 5)
└── README.md
```

---

## Frontend Setup & Run Instructions

1. Navigate to `frontend/`:
   ```bash
   cd frontend
   npm install
   ```
2. Copy `.env.example` to `.env` and configure the backend URL:
   ```bash
   cp .env.example .env
   ```
   `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

---

## Backend Setup, MongoDB & Run Instructions

1. Ensure MongoDB is running locally (default `mongodb://127.0.0.1:27017/swiftparcel`) or provide your MongoDB connection string.
2. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Copy `.env.example` to `.env` and set `PORT`, `MONGO_URI`, and `JWT_SECRET`:
   ```bash
   cp .env.example .env
   ```
   `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=replace_with_a_secure_secret
   ```
4. Seed initial hubs (including one non-operational hub) into MongoDB:
   ```bash
   npm run seed
   ```
5. Start the Express server (either command works):
   ```bash
   node server.js
   ```
   or
   ```bash
   npm start
   ```

---

## Task 3: Richardson Maturity Model Analysis

**Level Reached: Level 2 (HTTP Verbs & Status Codes)**  
The SwiftParcel API models distinct resource URIs (`/api/v1/auth/*`, `/api/v1/hubs`, `/api/v1/parcels/*`) and applies semantic HTTP methods (`GET` for retrieval, `POST` for creation, `PATCH` for partial state updates) alongside accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because JSON responses do not embed HATEOAS hypermedia links for runtime action discovery.

---

## Task 2: Lazy Loading & Bundle Size Evidence

`AgentPanel` is loaded via `React.lazy(() => import('./pages/AgentPanel'))` wrapped in `<Suspense fallback={...}>` inside `frontend/src/App.jsx`, producing a dedicated chunk (`dist/assets/AgentPanel-*.js`) that is fetched only when an authenticated `agent` opens `/agent`.

| Build State | Main JS Bundle (`dist/assets/index-*.js`) | Gzip Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before lazy loading (Task 1 eager import) | `269.69 kB` | `85.21 kB` | None |
| After lazy loading (Task 2 `React.lazy` + `Suspense`) | `275.43 kB` (includes Task 2 API & filter code) | `86.92 kB` | `dist/assets/AgentPanel-BmZyRIAY.js` (`4.72 kB`, gzip `1.68 kB`) |

> Note: When capturing the build screenshot for the report, run `npm run build` in `frontend/` to see `dist/assets/AgentPanel-*.js` listed separately, and use Chrome DevTools **Network** tab (`Slow 3G`) to confirm the `AgentPanel` chunk downloads only upon navigating to `/agent`.

---

## Task 5: Caching, Event-Driven Processing & Scaling Analysis

### (a) & (b) `GET /api/v1/hubs` Cache Response-Time Comparison (`node-cache`, 60s TTL)

`GET /api/v1/hubs` caches the MongoDB query result under key `'hubs:all'` with a 60-second TTL and sets `X-Cache: MISS` or `X-Cache: HIT`. Calling `PATCH /api/v1/hubs/:id` invalidates `'hubs:all'` with `cache.del('hubs:all')`.

| Run # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Run 1 | `14.24` | `3.12` |
| Run 2 | `5.13` | `2.78` |
| Run 3 | `5.88` | `2.61` |
| **Average** | **`8.42` ms** | **`2.84` ms** |

**Interpretation:** Cache hits are nearly 3× faster on average (`2.84 ms` vs `8.42 ms`) because `node-cache` serves the pre-loaded hub list directly from Node.js memory without paying MongoDB query, IPC, and BSON-deserialization overhead. *(You can also re-record 3 MISS/HIT timings directly from Postman's response-time badge for your PDF screenshot.)*

### (c) Event-Driven Background Notification Evidence

After saving a parcel in `POST /api/v1/parcels`, `parcelEvents.emit('parcel-booked', ...)` triggers the 2-second simulated SMS listener in `backend/listeners/notificationListener.js` asynchronously so the HTTP `201` response is sent without waiting:

```text
[NOTIFY] start 2026-12-08T09:19:44.967Z — SMS for SP1796721584962386 to t5_cust_1796721584758@example.com (dest: Surat)
[POST] [/api/v1/parcels] [201] [9.75 ms]
[NOTIFY] done  2026-12-08T09:19:46.976Z — SMS sent for SP1796721584962386
```

### (d) Multi-Instance Scaling Analysis

Across 3 load-balanced backend instances, `node-cache` breaks cache consistency because each instance holds an isolated local memory store, so invalidating `'hubs:all'` on one instance via `PATCH /api/v1/hubs/:id` leaves stale hub data on the other two instances. Likewise, an in-process `EventEmitter` only notifies listeners within the emitting Node process and loses pending 2-second notification jobs if that instance restarts or crashes. To maintain stateless service design where any instance can handle any request identically and scale horizontally, replace `node-cache` with a shared external cache like **Redis**, and replace `EventEmitter` with a durable distributed message queue/broker such as **RabbitMQ** or **BullMQ (Redis)**.

