import express from "express";
import {
  addReview,
  claimBatch,
  createBatch,
  getBatchById,
  getImpactSummary,
  listBatches,
  releaseClaim,
  resetDemoData,
  verifyPickup
} from "../utils/store.js";

const router = express.Router();

const handleError = (res, err) => {
  const status = err.status || 500;
  return res.status(status).json({ error: err.message || "Something went wrong." });
};

// List all batches with optional category, status, city, search & sort filters
router.get("/batches", async (req, res) => {
  try {
    const batches = await listBatches(req.query);
    return res.json({ count: batches.length, batches });
  } catch (err) {
    return handleError(res, err);
  }
});

// Live Social-Impact Ledger metrics
router.get("/impact", async (req, res) => {
  try {
    const impact = await getImpactSummary();
    return res.json(impact);
  } catch (err) {
    return handleError(res, err);
  }
});

// Reset demo data back to fresh seed batches
router.post("/reset", async (req, res) => {
  try {
    const batches = await resetDemoData();
    const impact = await getImpactSummary();
    return res.json({ message: "Demo rescue data reset.", batches, impact });
  } catch (err) {
    return handleError(res, err);
  }
});

// Get single batch details
router.get("/batches/:id", async (req, res) => {
  try {
    const batch = await getBatchById(req.params.id);
    if (!batch) {
      return res.status(404).json({ error: "Batch not found." });
    }
    return res.json({ batch });
  } catch (err) {
    return handleError(res, err);
  }
});

// Donor posts a new surplus batch
router.post("/batches", async (req, res) => {
  try {
    const batch = await createBatch(req.body);
    return res.status(201).json({ batch });
  } catch (err) {
    return handleError(res, err);
  }
});

// Verified NGO atomically claims an AVAILABLE batch & receives 6-digit pickup code
router.post("/batches/:id/claim", async (req, res) => {
  try {
    const batch = await claimBatch(req.params.id, req.body);
    return res.json({ batch });
  } catch (err) {
    return handleError(res, err);
  }
});

// Donor verifies 6-digit pickup code to complete handoff (CLAIMED -> PICKED_UP)
router.post("/batches/:id/verify-pickup", async (req, res) => {
  try {
    const batch = await verifyPickup(req.params.id, req.body?.code);
    return res.json({ batch });
  } catch (err) {
    return handleError(res, err);
  }
});

// Release a claimed batch back to AVAILABLE
router.post("/batches/:id/release", async (req, res) => {
  try {
    const batch = await releaseClaim(req.params.id);
    return res.json({ batch });
  } catch (err) {
    return handleError(res, err);
  }
});

// NGO leaves a trust rating & reliability review
router.post("/batches/:id/reviews", async (req, res) => {
  try {
    const batch = await addReview(req.params.id, req.body);
    return res.status(201).json({ batch });
  } catch (err) {
    return handleError(res, err);
  }
});

export default router;