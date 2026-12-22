<div align="center">

# ShelfLife

### Hyperlocal Surplus-to-NGO Rescue Map & Social-Impact Logistics Platform

*Connecting restaurants, pharmacies, bakeries, hostels, and hubs with verified NGOs to rescue time-sensitive perishables and essentials before they expire.*

![React](https://img.shields.io/badge/React-19-6f452c?style=for-the-badge&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Frontend-826d60?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-2f6f4e?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-In--Memory_Fallback-4a6572?style=for-the-badge&logo=mongodb&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-Geospatial_Map-b4691e?style=for-the-badge&logo=leaflet&logoColor=white)

</div>

---

## Overview

**ShelfLife** is a role-based geospatial resource distribution platform built to eliminate last-mile waste across food, near-expiry medicines, textbooks, and emergency relief supplies. Donors publish time-sensitive batches with live expiry windows, while verified NGOs browse an urgency-sorted rescue map, atomically lock batches to prevent double-booking, verify physical handoffs via 6-digit pickup codes, and publish verified rescues to a public **Social-Impact Ledger**.

---

## Interface & Workflow

### 1. Split-Screen Geospatial Rescue Map
Live urgency-sorted batch queue paired with an interactive **Leaflet** map displaying color-coded pins (*Critical <2h*, *Available*, *Claimed*, *Picked Up*), live ticking `HH:MM:SS` expiry countdowns, role switching (*NGO View* / *Donor View*), and category/city/status filters.

<p align="center">
  <img src="screenshots/rescue-map.png" alt="ShelfLife Split-Screen Geospatial Rescue Map" width="100%" />
</p>

### 2. Live Rescue Lifecycle & 6-Digit Handoff Verification
Every surplus batch moves atomically through **Available → Claimed → Picked Up** with partner trust ratings logged after each completed handoff.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="screenshots/rescue-queue.png" alt="Live Rescue Queue Status States" width="100%" /><br/>
      <sub><b>Urgency-Sorted Queue</b> — Available, Claimed & Rescued states</sub>
    </td>
    <td width="50%" align="center">
      <img src="screenshots/pickup-verified.png" alt="Verified Pickup Modal and Partner Reliability Feedback" width="100%" /><br/>
      <sub><b>Verified Handoff Modal</b> — 3-stage tracker & NGO reliability review</sub>
    </td>
  </tr>
</table>

### 3. Public Social-Impact Ledger
Every 6-digit pickup verification automatically increments total units rescued, waste diverted (kg), estimated CO₂ avoided, active partner NGOs, and category-level supply metrics.

<p align="center">
  <img src="screenshots/impact-ledger.png" alt="ShelfLife Public Social-Impact Ledger" width="100%" />
</p>

### 4. Donor Batch Publishing
Businesses, hostels, pharmacies, and individuals publish time-sensitive surplus inventory with quantity, estimated weight, expiry window, city/pincode, and dispatch instructions directly onto the live map.

<p align="center">
  <img src="screenshots/post-surplus.png" alt="Post Surplus Batch Modal" width="100%" />
</p>

---

## Key Engineering Features

* **Atomic Claim Locking:** Transactional claim checks (`status: "AVAILABLE"` + unexpired timestamp) ensure two NGOs cannot claim the same batch simultaneously, returning HTTP `409 Conflict` on race conditions.
* **6-Digit Pickup Verification Codes:** Claiming generates a unique 6-digit handoff code; donors validate the code at dispatch to transition batches from `CLAIMED` to `PICKED_UP` and credit the impact ledger.
* **Live Expiry & Urgency Engine:** Real-time 1-second countdowns classify batches into `CRITICAL` (`<2h`), `HIGH` (`<6h`), `MODERATE`, `STANDARD`, or `EXPIRED`, automatically prioritizing urgent perishables at the top of the queue.
* **Zero-Config Dual Persistence:** Uses **MongoDB + Mongoose** when `MONGODB_URI` is provided and automatically falls back to a seeded in-memory demo store for instant local testing.
* **Interactive Geospatial Visualization:** Built with **Leaflet** and OpenStreetMap tiles (zero API key required) with synced card-to-pin fly-to navigation and hover tooltips.

---

## System Architecture

```mermaid
flowchart LR
    U[Donor / Verified NGO] --> FE[React + Vite Split-Screen UI]
    FE -->|REST API| API[Express.js Server :8080]
    API --> ENG[Rescue & Impact Engine<br/>Urgency Sort • 6-Digit Codes • Ledger]
    API --> STORE[Dual Persistence Layer]
    STORE -->|If MONGODB_URI set| DB[(MongoDB / Mongoose)]
    STORE -->|Default Demo Mode| MEM[(In-Memory Seeded Store)]
```

---

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check & active storage mode (`mongodb` or `in-memory`) |
| `GET` | `/api/batches` | List batches with `category`, `status`, `city`, `search`, and `sort` filters |
| `GET` | `/api/batches/:id` | Fetch single batch details with live urgency metadata |
| `POST` | `/api/batches` | Publish a new time-sensitive surplus batch |
| `POST` | `/api/batches/:id/claim` | Atomically lock an `AVAILABLE` batch for an NGO & issue a 6-digit code |
| `POST` | `/api/batches/:id/verify-pickup` | Validate 6-digit pickup code (`CLAIMED` → `PICKED_UP`) & update ledger |
| `POST` | `/api/batches/:id/release` | Release a claimed batch back to `AVAILABLE` |
| `POST` | `/api/batches/:id/reviews` | Submit post-pickup NGO reliability rating & feedback |
| `GET` | `/api/impact` | Retrieve live Social-Impact Ledger totals, category breakdown & recent rescues |
| `POST` | `/api/reset` | Reset demo batches and ledger metrics |

---

## Running Locally

### Prerequisites
* **Node.js** v18+ and **npm**
* *(Optional)* MongoDB Atlas URI in `backend/.env` — leave `MONGODB_URI=` blank to run instantly in seeded in-memory mode.

### 1. Start the Backend
```bash
cd backend
npm install
npm run dev
```
Backend runs at `http://localhost:8080`.

### 2. Start the Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## Project Structure

```text
ShelfLife/
├── backend/
│   ├── data/seedBatches.js      # Seeded surplus batches & baseline impact metrics
│   ├── models/Batch.js          # Mongoose schema for batches, claims & reviews
│   ├── routes/batches.js        # REST API endpoints
│   ├── utils/rescueEngine.js    # Urgency classification, sorting & ledger engine
│   ├── utils/store.js           # Atomic claim logic + MongoDB/in-memory store
│   └── server.js                # Express server entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── RescueMap.jsx        # Interactive Leaflet map with urgency pins
│       │   ├── BatchModal.jsx       # Claim lock, 6-digit verification & reviews
│       │   ├── PostBatchModal.jsx   # Donor surplus publishing modal
│       │   └── ImpactLedger.jsx     # Public Social-Impact Ledger analytics view
│       ├── utils/formatters.js      # Live countdown & pin color helpers
│       ├── App.jsx                  # Main split-screen workspace
│       └── index.css                # Warm cream & espresso civic-tech theme
├── screenshots/                     # README screenshots
├── .gitignore
└── README.md
```
