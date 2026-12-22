import { BASELINE_IMPACT } from "../data/seedBatches.js";

export const CITY_COORDS = {
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  "new delhi": { lat: 28.6139, lng: 77.209 },
  delhi: { lat: 28.6139, lng: 77.209 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  pune: { lat: 18.5204, lng: 73.8567 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  ranchi: { lat: 23.3441, lng: 85.3096 }
};

export const CATEGORY_IMAGES = {
  Food: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
  Medicine: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80",
  Books: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80",
  Relief: "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=800&q=80"
};

export function generatePickupCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function resolveCoordinates(city = "Bengaluru", lat, lng) {
  const parsedLat = Number(lat);
  const parsedLng = Number(lng);
  if (Number.isFinite(parsedLat) && Number.isFinite(parsedLng) && parsedLat !== 0 && parsedLng !== 0) {
    return { lat: parsedLat, lng: parsedLng };
  }

  const base = CITY_COORDS[city.trim().toLowerCase()] || CITY_COORDS.bengaluru;
  const jitter = () => (Math.random() - 0.5) * 0.04;
  return {
    lat: Number((base.lat + jitter()).toFixed(4)),
    lng: Number((base.lng + jitter()).toFixed(4))
  };
}

export function enrichBatch(batch) {
  const now = Date.now();
  const expiresMs = new Date(batch.expiresAt).getTime();
  const msRemaining = Math.max(0, expiresMs - now);
  const hoursRemaining = Number((msRemaining / (1000 * 60 * 60)).toFixed(2));

  let effectiveStatus = batch.status;
  if (effectiveStatus === "AVAILABLE" && msRemaining === 0) {
    effectiveStatus = "EXPIRED";
  }

  let urgency = "STANDARD";
  if (effectiveStatus === "PICKED_UP") {
    urgency = "COMPLETED";
  } else if (effectiveStatus === "EXPIRED") {
    urgency = "EXPIRED";
  } else if (hoursRemaining <= 2) {
    urgency = "CRITICAL";
  } else if (hoursRemaining <= 6) {
    urgency = "HIGH";
  } else if (hoursRemaining <= 24) {
    urgency = "MODERATE";
  }

  return {
    ...batch,
    status: effectiveStatus,
    msRemaining,
    hoursRemaining,
    urgency
  };
}

const STATUS_PRIORITY = {
  AVAILABLE: 0,
  CLAIMED: 1,
  PICKED_UP: 2,
  EXPIRED: 3
};

export function sortBatches(batches, sortBy = "urgency") {
  const copy = [...batches];

  if (sortBy === "quantity") {
    return copy.sort((a, b) => b.quantity - a.quantity);
  }

  if (sortBy === "newest") {
    return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  return copy.sort((a, b) => {
    const statusDiff = (STATUS_PRIORITY[a.status] ?? 9) - (STATUS_PRIORITY[b.status] ?? 9);
    if (statusDiff !== 0) return statusDiff;
    return new Date(a.expiresAt) - new Date(b.expiresAt);
  });
}

export function computeImpactLedger(batches) {
  const enriched = batches.map(enrichBatch);
  const pickedUp = enriched.filter((b) => b.status === "PICKED_UP");
  const available = enriched.filter((b) => b.status === "AVAILABLE");
  const claimed = enriched.filter((b) => b.status === "CLAIMED");
  const critical = available.filter((b) => b.urgency === "CRITICAL");

  const sessionUnits = pickedUp.reduce((sum, b) => sum + Number(b.quantity || 0), 0);
  const sessionKg = pickedUp.reduce((sum, b) => sum + Number(b.estimatedKg || 0), 0);

  const ngoSet = new Set();
  enriched.forEach((b) => {
    if (b.claimedBy?.ngoName) ngoSet.add(b.claimedBy.ngoName.trim());
  });

  const totalUnitsRescued = BASELINE_IMPACT.unitsRescued + sessionUnits;
  const totalKgDiverted = Math.round(BASELINE_IMPACT.kgDiverted + sessionKg);
  const co2AvoidedKg = Math.round(totalKgDiverted * 2.5);

  const byCategory = ["Food", "Medicine", "Books", "Relief"].map((category) => {
    const matching = enriched.filter((b) => b.category === category);
    return {
      category,
      activeCount: matching.filter((b) => b.status === "AVAILABLE").length,
      claimedCount: matching.filter((b) => b.status === "CLAIMED").length,
      rescuedUnits: matching
        .filter((b) => b.status === "PICKED_UP")
        .reduce((sum, b) => sum + Number(b.quantity || 0), 0)
    };
  });

  return {
    totalUnitsRescued,
    totalKgDiverted,
    co2AvoidedKg,
    completedPickups: BASELINE_IMPACT.completedPickups + pickedUp.length,
    activeNgos: BASELINE_IMPACT.activeNgos + ngoSet.size,
    liveAvailable: available.length,
    liveClaimed: claimed.length,
    criticalCount: critical.length,
    byCategory,
    recentRescues: pickedUp
      .sort((a, b) => new Date(b.pickedUpAt || b.createdAt) - new Date(a.pickedUpAt || a.createdAt))
      .slice(0, 6)
      .map((b) => ({
        id: b.id,
        title: b.title,
        category: b.category,
        quantity: b.quantity,
        unit: b.unit,
        estimatedKg: b.estimatedKg,
        donorName: b.donorName,
        ngoName: b.claimedBy?.ngoName || "Verified NGO",
        city: b.city,
        pickedUpAt: b.pickedUpAt
      }))
  };
}