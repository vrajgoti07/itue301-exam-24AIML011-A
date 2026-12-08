# SwiftParcel — Viva & Exam Mentor Notes

## A. File-by-File Plain-Language Explanation

### Backend (`backend/`)
- **`server.js`**: Entry point. Loads `.env` variables, registers `notificationListener` once so the `'parcel-booked'` event has a subscriber, connects to MongoDB via `connectDB()`, and starts `app.listen(PORT)`.
- **`app.js`**: Builds the Express pipeline in strict order: `requestLogger` → `cors` (exposing `X-Cache`) → `express.json()` → `/api/v1/*` routers → `notFound` (404) → `errorHandler` (global error mapper).
- **`config/db.js`**: Calls `mongoose.connect(process.env.MONGO_URI)` without hardcoding credentials.
- **`models/Customer.js`, `Hub.js`, `Parcel.js`**: Define strict Mongoose schemas with `{ timestamps: true }`, explicit `collection` names, regex/min/max/enum validators with custom messages, `select: false` on password, and a compound index `{ customerId: 1, createdAt: -1 }` on `Parcel`.
- **`utils/calculateCharge.js`**: Pure pricing helper (`Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1))`). Server recomputes this so clients cannot forge prices.
- **`utils/generateTrackingId.js`**: Builds `"SP" + Date.now() + 4 random digits`.
- **`utils/cache.js`**: Exports one shared `NodeCache({ stdTTL: 60 })` instance keyed by `'hubs:all'`.
- **`middleware/requestLogger.js`**: Starts a high-res timer (`process.hrtime.bigint()`) and hooks `res.on('finish')` to log `[METHOD] [PATH] [STATUS] [TIME ms]`.
- **`middleware/authGuard.js`**: Extracts `Authorization: Bearer <token>`, verifies it with `jwt.verify`, and attaches `req.user = { id, role }`. Missing/bad/expired tokens return `401`.
- **`middleware/authorize.js`**: Middleware factory `authorize(...roles)` that checks `req.user.role` and returns `403` if not permitted.
- **`middleware/validateParcel.js`**: Validates `destinationCity`, `weightKg`, `serviceType`, and `originHubId` *before* touching MongoDB, returning `400` with an `errors` list.
- **`middleware/notFound.js` & `errorHandler.js`**: Return clean JSON `{ success: false, message }` with zero stack traces leaked to clients; maps `ValidationError` (`400`), `11000` (`409`), `CastError` (`400`), and JWT errors (`401`).
- **`events/parcelEvents.js` & `listeners/notificationListener.js`**: Single shared `EventEmitter` instance. `parcelController` emits `'parcel-booked'` after saving and immediately returns `201`, while `notificationListener` simulates a 2-second async SMS inside `try/catch` plus an `'error'` listener.
- **`controllers/authController.js`, `hubController.js`, `parcelController.js`**: Implement registration (forcing `'customer'` role), login (`select('+password')`, `bcrypt.compare`), cached hub reads/invalidation, parcel booking, owner-only cancellation (supporting `_id` or `trackingId`), and forward-only agent status transitions.

### Frontend (`frontend/src/`)
- **`context/AuthContext.jsx`**: Holds `{ customer, token, role }`, persists to `localStorage`, and exposes `useAuth()`, `login()`, and `logout()`.
- **`context/ThemeContext.jsx` & `ToastContext.jsx`**: Manage light/dark `data-theme` persistence and accessible auto-dismissing toast alerts.
- **`utils/api.js`**: Central `fetch` wrapper reading `VITE_API_URL`, attaching `Bearer` tokens, throwing structured `ApiError`, and signaling network reachability.
- **`utils/calculateCharge.js`**: Mirrors backend pricing formula for live render-time estimates.
- **`components/ParcelCard.jsx`**: Strictly presentational (props only, zero API calls); displays status pill from `STATUS_COLOR_MAP`, `EXPRESS` badge when `serviceType === 'express'`, horizontal `Stepper`, and `Cancel` button only when `status === 'booked'`.
- **`components/ProtectedRoute.jsx`**: Redirects to `/` if no token; redirects to `/my-parcels` if `role` prop doesn't match.
- **`pages/LoginPage.jsx`**: Split hero + animated login/register toggle; registration auto-logs in immediately.
- **`pages/BookParcelPage.jsx`**: Fetches hubs, disables closed hubs, derives `estimate` directly during render, and shows a success modal with `trackingId`.
- **`pages/MyParcelsPage.jsx`**: Fetches `/parcels/my` with `loading`/`error`/`parcels` states and `finally`, logs out on `401`, filters client-side with `.filter()`, and updates a single cancelled parcel via `.map()`.
- **`pages/AgentPanel.jsx`**: Lazy-loaded via `React.lazy` + `<Suspense>` so Vite builds a separate JS chunk.

---

## B. 15 Likely Viva Questions & Short Answers

1. **Walk through the JWT authentication flow.**  
   On login, the backend verifies the password via `bcrypt.compare`, signs `{ id, role }` with `JWT_SECRET` (`expiresIn: '1h'`), and sends the token. The frontend stores it in `AuthContext`/`localStorage` and sends `Authorization: Bearer <token>` on protected requests. `authGuard` calls `jwt.verify` and sets `req.user`.
2. **Why use `bcrypt` with salt rounds = 10, and why `select: false` on password?**  
   `bcrypt` adds a unique random salt per password and is intentionally slow (2^10 iterations) to resist brute-force/rainbow-table attacks. `select: false` ensures queries never accidentally leak password hashes in API responses.
3. **Why does middleware order in `app.js` matter?**  
   `requestLogger` must be first so even 404/error responses are logged and timed. `cors` and `express.json()` must run before routers so `req.body` is parsed. `notFound` runs after routers, and `errorHandler` (4 args) must be last to catch errors passed via `next(err)`.
4. **Why is `estimate` derived during render in `BookParcelPage` instead of stored in `useState`?**  
   `estimate` depends completely on `weightKg` and `serviceType`. Deriving `const estimate = calculateCharge(...)` during render avoids extra state, prevents out-of-sync bugs, and removes unnecessary re-renders from `useEffect`.
5. **How does `React.lazy` + `Suspense` improve performance?**  
   `React.lazy(() => import('./pages/AgentPanel'))` tells Vite to split `AgentPanel` into a separate chunk so customers never download agent-only code on initial load. `<Suspense>` shows `"Loading agent tools…"` while the chunk fetches.
6. **Why set `setLoading(false)` inside a `finally` block in `MyParcelsPage`?**  
   `finally` runs whether the API call succeeds or throws an error, guaranteeing the loading skeleton never gets stuck on screen.
7. **How does cache invalidation work on `/api/v1/hubs`?**  
   `GET /hubs` caches the DB result under `'hubs:all'` for 60s (`X-Cache: MISS` then `HIT`). When an agent toggles a hub via `PATCH /hubs/:id`, `cache.del('hubs:all')` deletes the stale entry so the next `GET` refreshes from MongoDB.
8. **Why doesn't the notification listener block `POST /api/v1/parcels`?**  
   `parcelEvents.emit('parcel-booked', ...)` triggers the `async` listener without `await`. Express immediately sends `201 Created` in ~15 ms while the 2-second `setTimeout` promise runs asynchronously on the Node event loop.
9. **What is the difference between `EventEmitter` and a message queue (RabbitMQ/BullMQ)?**  
   `EventEmitter` is in-memory inside one Node process—if the server restarts or scales to 3 instances, events are lost or unshared. A message queue persists jobs externally, supports retries, and distributes work across multiple workers.
10. **Why have both `validateParcel` middleware AND Mongoose schema validation?**  
    `validateParcel` fails fast on malformed request shapes *before* hitting the database, saving DB round-trips. Mongoose schema validation acts as a second safety net enforcing data integrity (min, max, enum, regex) before persistence.
11. **What does `.populate('originHubId', 'name city')` do?**  
    It replaces the `ObjectId` stored in `originHubId` with the referenced `Hub` document's `name` and `city` fields, avoiding a second manual lookup.
12. **Why add the compound index `parcelSchema.index({ customerId: 1, createdAt: -1 })`?**  
    `GET /parcels/my` filters by `customerId` and sorts by `createdAt: -1`. This compound index lets MongoDB locate and return a customer's parcels already in newest-first order without scanning the whole collection or sorting in memory.
13. **What causes MongoDB error `11000`, and why return `409`?**  
    Error `11000` is a unique index violation (e.g., registering an email that already exists). Returning `409 Conflict` informs the client cleanly without exposing raw MongoDB error internals.
14. **What is a `CastError` in Mongoose?**  
    It occurs when a string that isn't a valid 24-hex-character ObjectId (e.g., `/hubs/abc`) is passed to `findById`. Our `errorHandler` maps it to `400 "Invalid id"`.
15. **What makes this architecture stateless, and what is its Richardson Maturity level?**  
    No user session state is stored in server memory—every authenticated request carries a self-contained JWT. It is **Richardson Level 2** because it uses resource URIs, proper HTTP verbs (`GET`, `POST`, `PATCH`), and accurate status codes, without HATEOAS hypermedia links (Level 3).
