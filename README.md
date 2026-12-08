# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 Advanced Web Development Frameworks (CHARUSAT) — Open-Book Practical Exam (SET A)  
**Repository Name Convention:** `itue301-exam-[roll-number]-[batch]` (e.g., `itue301-exam-24it045-A`)

SwiftParcel replaces phone-booked, spreadsheet-tracked parcel operations with a full-stack MERN-style courier booking and tracking platform featuring JWT authentication, role-based access control (`customer`, `agent`, `admin`), server-side pricing validation, in-memory hub caching (`node-cache`), and non-blocking event-driven notifications (`events`).

---

## 1. Tech Stack

- **Frontend:** React 18 (Vite), `react-router-dom`, `lucide-react`, Fetch API, CSS Variables (Light/Dark themes)
- **Backend:** Node.js, Express.js (CommonJS)
- **Database:** MongoDB with Mongoose ODM (`Customer`, `Hub`, `Parcel` collections)
- **Libraries:** `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`, `dotenv`, `cors`, `nodemon` (dev)

---

## 2. Environment Variables

Create `backend/.env` from `backend/.env.example` and `frontend/.env` from `frontend/.env.example`. **Never commit real `.env` files.**

| Variable | Location | Example Value | Purpose |
| :--- | :--- | :--- | :--- |
| `PORT` | `backend/.env` | `5000` | Express HTTP server port |
| `MONGO_URI` | `backend/.env` | `mongodb://127.0.0.1:27017/swiftparcel` | MongoDB local or Atlas connection string |
| `JWT_SECRET` | `backend/.env` | `super_secret_jwt_key_change_me` | Secret key used to sign and verify 1h JWTs |
| `CLIENT_URL` | `backend/.env` | `http://localhost:5173` | Allowed CORS origin for the Vite frontend |
| `VITE_API_URL` | `frontend/.env` | `http://localhost:5000/api/v1` | Base API URL consumed by `utils/api.js` |

---

## 3. MongoDB Setup & Run Instructions (Exact Order)

### Step 1: Start MongoDB (Local or Atlas)
- **Local:** Ensure MongoDB Community Server (`mongod`) is running on `127.0.0.1:27017`.
- **Atlas:** Create a free M0 cluster, allow your IP in Network Access, and paste the `mongodb+srv://...` connection string into `backend/.env` as `MONGO_URI`.

### Step 2: Install Dependencies & Configure `.env`
```bash
# 1. Backend install
cd backend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env

# 2. Frontend install
cd ../frontend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
```

### Step 3: Seed Hubs & Create the Agent Account
Run from inside the `backend/` folder:
```bash
cd backend
node seed/seedHubs.js
node seed/createAgent.js
```
`seedHubs.js` inserts 4 hubs (Ahmedabad, Vadodara, Surat, and Anand with `isOperational: false`).  
`createAgent.js` creates an agent user directly in MongoDB (`agent@swiftparcel.in` / `Agent@123`, `role: 'agent'`).

### Step 4: Start Backend & Frontend
```bash
# Terminal 1 — Backend (production: npm start | dev: npm run dev)
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 4. API Endpoints (`/api/v1`)

| Method | Endpoint | Auth / Role | Purpose | Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Health check | `200` |
| `POST` | `/api/v1/auth/register` | Public | Register customer (role forced `'customer'`) | `201`, `400`, `409` |
| `POST` | `/api/v1/auth/login` | Public | Login & issue 1h JWT `{ id, role }` | `200`, `401` |
| `GET` | `/api/v1/hubs` | Public | List hubs (`X-Cache: MISS` / `HIT`) | `200` |
| `PATCH` | `/api/v1/hubs/:id` | `agent` | Toggle `isOperational` & invalidate `'hubs:all'` | `200`, `400`, `401`, `403`, `404` |
| `POST` | `/api/v1/parcels` | `customer` | Book parcel, compute charge, emit `'parcel-booked'` | `201`, `400`, `401`, `403` |
| `GET` | `/api/v1/parcels/my` | `customer` | List logged-in customer's parcels (newest first) | `200`, `401`, `403` |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner | Cancel parcel (`_id` or `trackingId`, only if `'booked'`) | `200`, `400`, `401`, `403`, `404` |
| `PATCH` | `/api/v1/parcels/:id/status` | `agent` | Advance parcel strictly forward along lifecycle | `200`, `400`, `401`, `403`, `404` |

### Richardson Maturity Model Level
**Level 2 (HTTP Verbs + Resource URIs + Status Codes):** SwiftParcel exposes distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`), applies semantically appropriate HTTP methods (`GET`, `POST`, `PATCH`), and returns accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`). It does not embed hypermedia HATEOAS `_links` in responses, so it is Level 2 rather than Level 3.

---

## 5. Task 2 — Lazy Loading Bundle-Size Evidence

### Steps to Measure Before vs. After Lazy Loading
1. **Before lazy loading (baseline):** Temporarily open `frontend/src/App.jsx`, replace `const AgentPanel = lazy(() => import('./pages/AgentPanel'));` with `import AgentPanel from './pages/AgentPanel';`, remove `<Suspense>`, and run `npm run build` inside `frontend/`. Record the `dist/assets/index-*.js` raw KB and gzip KB below.
2. **After lazy loading:** Restore `React.lazy` + `<Suspense>` in `frontend/src/App.jsx` and run `npm run build` again. Verify Vite outputs a separate `dist/assets/AgentPanel-*.js` chunk alongside a smaller `index-*.js` main bundle.

| Build Mode | Main Bundle (`index-*.js`) Raw (KB) | Main Bundle Gzip (KB) | Separate `AgentPanel-*.js` Chunk? |
| :--- | :--- | :--- | :--- |
| Before lazy loading (`import AgentPanel`) | `[fill raw KB]` | `[fill gzip KB]` | No |
| After lazy loading (`React.lazy`) | `[fill raw KB]` | `[fill gzip KB]` | Yes (`[fill chunk KB]`) |

### Network Tab Verification (Slow 3G)
1. Run `npm run preview` (or `npm run dev`) in `frontend/`.
2. Open Chrome DevTools → **Network** tab → check **Disable cache** → set throttling to **Slow 3G**.
3. Clear the Network log, log in as the agent (`agent@swiftparcel.in` / `Agent@123`), and stay on the post-login view—verify no `AgentPanel` chunk is fetched before opening `/agent`.
4. Clear the log or highlight the new requests, click **Agent Panel** (`/agent`), and screenshot the Network waterfall showing `AgentPanel-*.js` downloading on demand.

---

## 6. Task 5(b) — Cache Performance Evidence

### How to Measure
1. Start the backend (`npm run dev`), or invalidate the cache by calling `PATCH /api/v1/hubs/:id` as an agent.
2. **Option A (Node Script):** Run `node scripts/measureCache.js` inside `backend/`. Repeat 3 rounds (restarting or toggling a hub before each round to capture 3 MISSes and 3 HITs).
3. **Option B (Postman):** Send `GET http://localhost:5000/api/v1/hubs` right after server start (inspect **Headers → `X-Cache: MISS`** and response time in ms), then send it 2 more times (inspect **`X-Cache: HIT`**).

| Request | Cache | Time (ms) |
| :--- | :--- | :--- |
| Request 1 | MISS | `[fill ms]` |
| Request 2 | MISS | `[fill ms]` |
| Request 3 | MISS | `[fill ms]` |
| **Average MISS** | **MISS** | **`[fill avg ms]`** |
| Request 1 | HIT | `[fill ms]` |
| Request 2 | HIT | `[fill ms]` |
| Request 3 | HIT | `[fill ms]` |
| **Average HIT** | **HIT** | **`[fill avg ms]`** |

**Interpretation:** Serving `/api/v1/hubs` from `node-cache` (`HIT`) eliminates the MongoDB network/query round-trip, reducing response latency significantly compared to cold database reads (`MISS`).

---

## 7. Task 5(c) — Non-Blocking Event Console Output

Because `parcelEvents.emit('parcel-booked', ...)` fires after saving without `await`, Express sends the `201 Created` response immediately while the 2-second SMS simulation finishes asynchronously in the background:

```text
[SERVER] SwiftParcel API running on http://localhost:5000
[NOTIFY] start 2026-12-08T08:30:10.112Z | Parcel SP17651826101104821 -> Mumbai (aarav@example.com)
[POST] /api/v1/parcels 201 18.42 ms
[NOTIFY] done 2026-12-08T08:30:12.115Z | Notification sent for SP17651826101104821
```
Notice `[POST] /api/v1/parcels 201 18.42 ms` is logged immediately (~18 ms), roughly 2 seconds *before* `[NOTIFY] done`.

---

## 8. Task 5(d) — Horizontal Scaling Analysis (3 Instances Behind a Load Balancer)

With 3 backend instances behind a load balancer, in-memory `node-cache` is isolated per process: each instance holds its own stale copy of `'hubs:all'`, and invalidating the cache on Instance 1 (`PATCH /hubs/:id`) will not clear Instances 2 or 3—so it must be replaced with a shared **Redis** cache. Similarly, Node's in-process `EventEmitter` only exists inside a single process, meaning pending events are lost if the instance crashes and cannot be consumed by worker instances; it should be replaced with a durable message broker or queue (**RabbitMQ**, **Kafka**, **AWS SQS**, or **BullMQ** on Redis). This aligns with stateless service design: application instances hold no local state (JWTs are already stateless), while shared cache and async job queues live in external backing services so any instance can serve any request.

---

## 9. Testing with Postman / Thunder Client

1. Import `postman/SwiftParcel_SetA.postman_collection.json` into Postman or Thunder Client.
2. Run **Auth → Register Customer** (`201`) and **Auth → Login Customer** (`200`)—copy the returned `token` into the collection variable `customerToken` (and run `Login Agent` for `agentToken`).
3. Run **Hubs → Get All Hubs** twice to verify `X-Cache: MISS` then `X-Cache: HIT`, and test all happy-path and failure requests (`400`, `401`, `403`, `404`, `409`).
