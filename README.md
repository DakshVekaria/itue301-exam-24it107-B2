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
| After lazy loading (Task 2 `React.lazy` + `Suspense`) | `275.34 kB` (includes Task 2 API & filter code) | `86.89 kB` | `dist/assets/AgentPanel-COSi581w.js` (`0.66 kB`, gzip `0.36 kB`) |

> Note: When capturing the build screenshot for the report, run `npm run build` in `frontend/` to see `dist/assets/AgentPanel-*.js` listed separately, and use Chrome DevTools **Network** tab (`Slow 3G`) to confirm the `AgentPanel` chunk downloads only upon navigating to `/agent`.

