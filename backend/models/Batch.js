import mongoose from "mongoose";

const ClaimSchema = new mongoose.Schema(
  {
    ngoName: { type: String, required: true },
    coordinator: { type: String, required: true },
    phone: { type: String, default: "" },
    claimedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const ReviewSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    ngoName: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const BatchSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ["Food", "Medicine", "Books", "Relief"],
    required: true
  },
  quantity: { type: Number, required: true, min: 1 },
  unit: { type: String, default: "units" },
  estimatedKg: { type: Number, default: 0, min: 0 },
  donorName: { type: String, required: true, trim: true },
  donorType: { type: String, default: "Community Hub" },
  donorPhone: { type: String, default: "" },
  donorRating: { type: Number, default: 5.0, min: 1, max: 5 },
  city: { type: String, required: true, trim: true },
  area: { type: String, required: true, trim: true },
  pincode: { type: String, default: "" },
  address: { type: String, required: true },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  imageUrl: { type: String, default: "" },
  handlingNotes: { type: String, default: "" },
  status: {
    type: String,
    enum: ["AVAILABLE", "CLAIMED", "PICKED_UP", "EXPIRED"],
    default: "AVAILABLE",
    index: true
  },
  expiresAt: { type: Date, required: true },
  claimedBy: { type: ClaimSchema, default: null },
  pickupCode: { type: String, default: null },
  pickedUpAt: { type: Date, default: null },
  reviews: { type: [ReviewSchema], default: [] },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Batch", BatchSchema);