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
  <img src="rescue-map.png" alt="ShelfLife Split-Screen Geospatial Rescue Map" width="100%" />
</p>

### 2. Live Rescue Lifecycle & 6-Digit Handoff Verification
Every surplus batch moves atomically through **Available → Claimed → Picked Up** with partner trust ratings logged after each completed handoff.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="rescue-queue.png" alt="Live Rescue Queue Status States" width="100%" /><br/>
      <sub><b>Urgency-Sorted Queue</b> — Available, Claimed & Rescued states</sub>
    </td>
    <td width="50%" align="center">
      <img src="pickup-verified.png" alt="Verified Pickup Modal and Partner Reliability Feedback" width="100%" /><br/>
      <sub><b>Verified Handoff Modal</b> — 3-stage tracker & NGO reliability review</sub>
    </td>
  </tr>
</table>

### 3. Public Social-Impact Ledger
Every 6-digit pickup verification automatically increments total units rescued, waste diverted (kg), estimated
