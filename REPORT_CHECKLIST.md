# Report Checklist — `[RollNo]_SetA_Report.pdf`

Follow these exact steps to capture all 7 required screenshots for your exam PDF report.

---

### Screenshot 1: `MyParcelsPage` with ParcelCards, Status Badges & Filter
- **What to click:** Log in as a customer (`/`), book 2–3 parcels (at least one `express` and one `standard`), navigate to **My Parcels** (`/my-parcels`). Click one of the status filter chips (or keep `All` visible with the filter bar and search box).
- **What must be visible:** Greeting (`Hi, <Name>`), 4 summary stat cards, status filter chips/dropdown, multiple `ParcelCard` components showing `trackingId`, `destinationCity`, `weightKg`, `EXPRESS` badge, coloured status pill badges (`booked` blue, etc.), horizontal stepper, `₹` charge, and `Cancel` button on `booked` cards.

### Screenshot 2: Postman `POST /api/v1/parcels` Returning `201`
- **What to click:** In Postman, select **`5. Parcels — Book Express Parcel (201)`**. Set `Authorization: Bearer <customerToken>` and a valid `originHubId`, `weightKg: 2`, `serviceType: "express"`, and `charge: 1` (to prove server overrides it). Click **Send**.
- **What must be visible:** Request method/URL (`POST .../api/v1/parcels`), request JSON body, response status **`201 Created`**, and response JSON showing `success: true`, generated `trackingId` (`SP...`), and server-calculated `charge: 135`.

### Screenshot 3: Postman `400` or `409` Error Response (Task 4)
- **What to click:** Select **`5b. Parcels — Book Validation Failure (400)`** (or **`1b. Auth — Register Duplicate Email (409)`** / **`5c. Parcels — Book Closed Hub (400)`**) and click **Send**.
- **What must be visible:** Status **`400 Bad Request`** (or **`409 Conflict`**) and clean JSON `{ "success": false, "message": "...", "errors": [...] }` with **no stack trace**.

### Screenshot 4: Build Output (`AgentPanel` Chunk) + Network Tab Under Slow 3G
- **Part A (Terminal):** Run `npm run build` inside `frontend/` and screenshot the Vite output listing `dist/assets/index-*.js` and the separate `dist/assets/AgentPanel-*.js` chunk.
- **Part B (Browser DevTools):** Run `npm run preview` (or `npm run dev`), open DevTools (`F12`) → **Network** tab → check **Disable cache** → select **Slow 3G** → clear network log → log in as `agent@swiftparcel.in` → click **Agent Panel** (`/agent`).
- **What must be visible:** Both the Vite build table showing the separate `AgentPanel-*.js` file and the Chrome Network tab under **Slow 3G** showing `AgentPanel-*.js` downloaded only upon navigating to `/agent`.

### Screenshot 5: Postman Headers Showing `X-Cache: MISS` Then `HIT`
- **What to click:** Restart backend (or toggle a hub) to clear cache. Send **`3. Hubs — Get All Hubs`** once → open the response **Headers** tab (`X-Cache: MISS`). Click **Send** again → open **Headers** (`X-Cache: HIT`). Capture side-by-side or two clear screenshots.
- **What must be visible:** `GET http://localhost:5000/api/v1/hubs`, `200 OK`, and the **`X-Cache: MISS`** header on request 1 vs **`X-Cache: HIT`** (plus lower response time in ms) on request 2.

### Screenshot 6: Backend Console Log (`POST` Logged Before `[NOTIFY] done`)
- **What to click:** Watch the terminal running `npm run dev` in `backend/` immediately after sending `POST /api/v1/parcels`.
- **What must be visible:**
  1. `[NOTIFY] start <ISO timestamp>`
  2. `[POST] /api/v1/parcels 201 <few ms>` (logged immediately!)
  3. `[NOTIFY] done <ISO timestamp>` (~2 seconds later)

### Screenshot 7: MongoDB Compass / Atlas Showing Saved `Parcel` Document
- **What to click:** Open MongoDB Compass (connected to `mongodb://127.0.0.1:27017`) or MongoDB Atlas → Browse Collections → `swiftparcel` database → **`Parcel`** collection.
- **What must be visible:** Collection name `Parcel` (exact case), document fields (`trackingId`, `customerId`, `originHubId`, `destinationCity`, `weightKg`, `serviceType`, `charge`, `status`, `createdAt`, `updatedAt`).
