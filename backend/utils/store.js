import mongoose from "mongoose";
import Batch from "../models/Batch.js";
import { createInitialBatches } from "../data/seedBatches.js";
import {
  CATEGORY_IMAGES,
  computeImpactLedger,
  enrichBatch,
  generatePickupCode,
  resolveCoordinates,
  sortBatches
} from "./rescueEngine.js";

let memoryBatches = createInitialBatches();
let sequenceCounter = 108;

const isDbReady = () => mongoose.connection.readyState === 1;

export async function initStore() {
  if (isDbReady()) {
    const count = await Batch.countDocuments();
    if (count === 0) {
      await Batch.insertMany(createInitialBatches());
      console.log("Seeded MongoDB with initial ShelfLife rescue batches.");
    }
    sequenceCounter = Math.max(108, (await Batch.countDocuments()) + 101);
  } else {
    memoryBatches = createInitialBatches();
  }
}

async function getAllRawBatches() {
  if (isDbReady()) {
    return Batch.find({}).lean();
  }
  return memoryBatches;
}

export async function listBatches(filters = {}) {
  const { category, status, city, search, sort = "urgency" } = filters;
  const raw = await getAllRawBatches();
  let enriched = raw.map(enrichBatch);

  if (category && category !== "All") {
    enriched = enriched.filter(
      (b) => b.category.toLowerCase() === category.toLowerCase()
    );
  }

  if (status && status !== "ALL") {
    enriched = enriched.filter((b) => b.status === status.toUpperCase());
  }

  if (city && city !== "All") {
    enriched = enriched.filter(
      (b) => b.city.toLowerCase() === city.toLowerCase()
    );
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    enriched = enriched.filter((b) =>
      [b.id, b.title, b.donorName, b.area, b.city, b.pincode, b.category]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(q))
    );
  }

  return sortBatches(enriched, sort);
}

export async function getBatchById(id) {
  const raw = isDbReady()
    ? await Batch.findOne({ id }).lean()
    : memoryBatches.find((b) => b.id === id);

  return raw ? enrichBatch(raw) : null;
}

export async function createBatch(payload = {}) {
  const {
    title,
    category = "Food",
    quantity,
    unit = "units",
    estimatedKg,
    donorName,
    donorType = "Community Hub",
    donorPhone = "",
    city = "Bengaluru",
    area = "Central",
    pincode = "",
    address,
    lat,
    lng,
    imageUrl,
    handlingNotes = "",
    expiresInHours = 4
  } = payload;

  if (!title?.trim() || !donorName?.trim() || !address?.trim()) {
    const err = new Error("Title, donor name, and pickup address are required.");
    err.status = 400;
    throw err;
  }

  const parsedQty = Math.max(1, Number(quantity) || 1);
  const parsedHours = Math.max(0.5, Number(expiresInHours) || 4);
  const coords = resolveCoordinates(city, lat, lng);

  const newBatch = {
    id: `SL-${sequenceCounter++}`,
    title: title.trim(),
    category: ["Food", "Medicine", "Books", "Relief"].includes(category)
      ? category
      : "Food",
    quantity: parsedQty,
    unit: unit.trim() || "units",
    estimatedKg:
      estimatedKg !== undefined && estimatedKg !== ""
        ? Math.max(0, Number(estimatedKg) || 0)
        : Math.max(1, Math.round(parsedQty * 0.4)),
    donorName: donorName.trim(),
    donorType: donorType.trim() || "Community Hub",
    donorPhone: donorPhone.trim(),
    donorRating: 5.0,
    city: city.trim() || "Bengaluru",
    area: area.trim() || "Central",
    pincode: String(pincode || "").trim(),
    address: address.trim(),
    lat: coords.lat,
    lng: coords.lng,
    imageUrl: imageUrl?.trim() || CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Food,
    handlingNotes: handlingNotes.trim(),
    status: "AVAILABLE",
    expiresAt: new Date(Date.now() + parsedHours * 60 * 60 * 1000).toISOString(),
    claimedBy: null,
    pickupCode: null,
    pickedUpAt: null,
    reviews: [],
    createdAt: new Date().toISOString()
  };

  if (isDbReady()) {
    const saved = await Batch.create(newBatch);
    return enrichBatch(saved.toObject());
  }

  memoryBatches.unshift(newBatch);
  return enrichBatch(newBatch);
}

export async function claimBatch(id, { ngoName, coordinator, phone = "" } = {}) {
  if (!ngoName?.trim() || !coordinator?.trim()) {
    const err = new Error("NGO name and coordinator name are required to claim a batch.");
    err.status = 400;
    throw err;
  }

  const pickupCode = generatePickupCode();
  const claimInfo = {
    ngoName: ngoName.trim(),
    coordinator: coordinator.trim(),
    phone: phone.trim(),
    claimedAt: new Date().toISOString()
  };

  if (isDbReady()) {
    // Atomic MongoDB lock: succeeds only if still AVAILABLE and unexpired
    const locked = await Batch.findOneAndUpdate(
      { id, status: "AVAILABLE", expiresAt: { $gt: new Date() } },
      { $set: { status: "CLAIMED", claimedBy: claimInfo, pickupCode } },
      { new: true }
    ).lean();

    if (!locked) {
      const existing = await Batch.findOne({ id }).lean();
      if (!existing) {
        const err = new Error("Batch not found.");
        err.status = 404;
        throw err;
      }
      const err = new Error(
        existing.status === "CLAIMED"
          ? `Already claimed by ${existing.claimedBy?.ngoName || "another NGO"}.`
          : "This batch is no longer available to claim."
      );
      err.status = 409;
      throw err;
    }

    return enrichBatch(locked);
  }

  const index = memoryBatches.findIndex((b) => b.id === id);
  if (index === -1) {
    const err = new Error("Batch not found.");
    err.status = 404;
    throw err;
  }

  const target = enrichBatch(memoryBatches[index]);
  if (target.status !== "AVAILABLE") {
    const err = new Error(
      target.status === "CLAIMED"
        ? `Already claimed by ${target.claimedBy?.ngoName || "another NGO"}.`
        : `Cannot claim a batch with status ${target.status}.`
    );
    err.status = 409;
    throw err;
  }

  memoryBatches[index] = {
    ...memoryBatches[index],
    status: "CLAIMED",
    claimedBy: claimInfo,
    pickupCode
  };

  return enrichBatch(memoryBatches[index]);
}

export async function verifyPickup(id, code) {
  const cleanCode = String(code || "").trim();
  if (!/^\d{6}$/.test(cleanCode)) {
    const err = new Error("Enter the 6-digit pickup verification code.");
    err.status = 400;
    throw err;
  }

  if (isDbReady()) {
    const existing = await Batch.findOne({ id }).lean();
    if (!existing) {
      const err = new Error("Batch not found.");
      err.status = 404;
      throw err;
    }
    if (existing.status !== "CLAIMED") {
      const err = new Error("Only CLAIMED batches can be verified for pickup.");
      err.status = 409;
      throw err;
    }
    if (existing.pickupCode !== cleanCode) {
      const err = new Error("Invalid 6-digit pickup code. Double-check with the claiming NGO.");
      err.status = 400;
      throw err;
    }

    const updated = await Batch.findOneAndUpdate(
      { id, status: "CLAIMED", pickupCode: cleanCode },
      { $set: { status: "PICKED_UP", pickedUpAt: new Date() } },
      { new: true }
    ).lean();

    return enrichBatch(updated);
  }

  const index = memoryBatches.findIndex((b) => b.id === id);
  if (index === -1) {
    const err = new Error("Batch not found.");
    err.status = 404;
    throw err;
  }

  const target = memoryBatches[index];
  if (target.status !== "CLAIMED") {
    const err = new Error("Only CLAIMED batches can be verified for pickup.");
    err.status = 409;
    throw err;
  }

  if (target.pickupCode !== cleanCode) {
    const err = new Error("Invalid 6-digit pickup code. Double-check with the claiming NGO.");
    err.status = 400;
    throw err;
  }

  memoryBatches[index] = {
    ...target,
    status: "PICKED_UP",
    pickedUpAt: new Date().toISOString()
  };

  return enrichBatch(memoryBatches[index]);
}

export async function releaseClaim(id) {
  if (isDbReady()) {
    const updated = await Batch.findOneAndUpdate(
      { id, status: "CLAIMED" },
      { $set: { status: "AVAILABLE", claimedBy: null, pickupCode: null } },
      { new: true }
    ).lean();

    if (!updated) {
      const err = new Error("Only currently CLAIMED batches can be released.");
      err.status = 409;
      throw err;
    }
    return enrichBatch(updated);
  }

  const index = memoryBatches.findIndex((b) => b.id === id);
  if (index === -1 || memoryBatches[index].status !== "CLAIMED") {
    const err = new Error("Only currently CLAIMED batches can be released.");
    err.status = 409;
    throw err;
  }

  memoryBatches[index] = {
    ...memoryBatches[index],
    status: "AVAILABLE",
    claimedBy: null,
    pickupCode: null
  };

  return enrichBatch(memoryBatches[index]);
}

export async function addReview(id, { ngoName, rating, comment = "" } = {}) {
  const numRating = Number(rating);
  if (!ngoName?.trim() || !Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
    const err = new Error("NGO name and a rating between 1 and 5 are required.");
    err.status = 400;
    throw err;
  }

  const review = {
    id: `rev-${Date.now()}`,
    ngoName: ngoName.trim(),
    rating: numRating,
    comment: comment.trim(),
    createdAt: new Date().toISOString()
  };

  if (isDbReady()) {
    const batch = await Batch.findOne({ id });
    if (!batch) {
      const err = new Error("Batch not found.");
      err.status = 404;
      throw err;
    }
    batch.reviews.unshift(review);
    const avg =
      batch.reviews.reduce((sum, r) => sum + r.rating, 0) / batch.reviews.length;
    batch.donorRating = Number(avg.toFixed(1));
    await batch.save();
    return enrichBatch(batch.toObject());
  }

  const index = memoryBatches.findIndex((b) => b.id === id);
  if (index === -1) {
    const err = new Error("Batch not found.");
    err.status = 404;
    throw err;
  }

  const existingReviews = [review, ...(memoryBatches[index].reviews || [])];
  const avg =
    existingReviews.reduce((sum, r) => sum + r.rating, 0) / existingReviews.length;

  memoryBatches[index] = {
    ...memoryBatches[index],
    reviews: existingReviews,
    donorRating: Number(avg.toFixed(1))
  };

  return enrichBatch(memoryBatches[index]);
}

export async function getImpactSummary() {
  const raw = await getAllRawBatches();
  return computeImpactLedger(raw);
}

export async function resetDemoData() {
  const fresh = createInitialBatches();
  sequenceCounter = 108;

  if (isDbReady()) {
    await Batch.deleteMany({});
    await Batch.insertMany(fresh);
  } else {
    memoryBatches = fresh;
  }

  return listBatches();
}