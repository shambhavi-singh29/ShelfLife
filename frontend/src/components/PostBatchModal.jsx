import { useState } from "react";
import { PlusCircle, X } from "lucide-react";
import { API_BASE } from "../utils/formatters";

const CITIES = [
  "Bengaluru",
  "Mumbai",
  "New Delhi",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Kolkata",
  "Ranchi"
];

const DONOR_TYPES = [
  "Restaurant",
  "Bakery",
  "Supermarket",
  "Pharmacy",
  "Hostel",
  "Community Hub",
  "Individual"
];

export default function PostBatchModal({ onClose, onBatchCreated }) {
  const [form, setForm] = useState({
    title: "",
    category: "Food",
    quantity: 30,
    unit: "meals",
    estimatedKg: 14,
    donorName: "",
    donorType: "Restaurant",
    donorPhone: "",
    city: "Bengaluru",
    area: "",
    pincode: "",
    address: "",
    expiresInHours: 3,
    handlingNotes: "",
    imageUrl: ""
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleCategoryChange = (category) => {
    const defaultUnits = {
      Food: "meals",
      Medicine: "packs",
      Books: "books",
      Relief: "kits"
    };
    setForm((prev) => ({
      ...prev,
      category,
      unit: defaultUnits[category] || "units"
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/batches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
          estimatedKg: Number(form.estimatedKg),
          expiresInHours: Number(form.expiresInHours)
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not post surplus batch.");
      onBatchCreated(data.batch);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3>Post Surplus Batch</h3>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>
              List time-sensitive supplies for nearby verified NGOs to claim immediately
            </div>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && <div className="alert-banner">{error}</div>}

          <div className="form-grid">
            <div className="field full">
              <label>Batch Title *</label>
              <input
                required
                placeholder="e.g., Fresh Veg Biryani & Raita Trays — Event Surplus"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Category *</label>
              <select
                value={form.category}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                <option value="Food">Food</option>
                <option value="Medicine">Medicine</option>
                <option value="Books">Books</option>
                <option value="Relief">Relief</option>
              </select>
            </div>

            <div className="field">
              <label>Expires In (Hours) *</label>
              <input
                type="number"
                min="0.5"
                max="168"
                step="0.5"
                required
                value={form.expiresInHours}
                onChange={(e) => updateField("expiresInHours", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={form.quantity}
                onChange={(e) => updateField("quantity", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Unit Label</label>
              <input
                placeholder="meals / packs / books / kits"
                value={form.unit}
                onChange={(e) => updateField("unit", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Estimated Weight (kg)</label>
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.estimatedKg}
                onChange={(e) => updateField("estimatedKg", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Donor Type</label>
              <select
                value={form.donorType}
                onChange={(e) => updateField("donorType", e.target.value)}
              >
                {DONOR_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Donor / Organization Name *</label>
              <input
                required
                placeholder="e.g., Spice Route Kitchen"
                value={form.donorName}
                onChange={(e) => updateField("donorName", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Dispatch Contact Phone</label>
              <input
                placeholder="+91 98XXX XXXXX"
                value={form.donorPhone}
                onChange={(e) => updateField("donorPhone", e.target.value)}
              />
            </div>

            <div className="field">
              <label>City *</label>
              <select
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
              >
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Neighborhood / Area *</label>
              <input
                required
                placeholder="e.g., Indiranagar / Morabadi"
                value={form.area}
                onChange={(e) => updateField("area", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Pincode</label>
              <input
                placeholder="e.g., 560038"
                value={form.pincode}
                onChange={(e) => updateField("pincode", e.target.value)}
              />
            </div>

            <div className="field">
              <label>Photo URL (optional)</label>
              <input
                placeholder="Auto-assigned by category if left blank"
                value={form.imageUrl}
                onChange={(e) => updateField("imageUrl", e.target.value)}
              />
            </div>

            <div className="field full">
              <label>Full Pickup Address *</label>
              <input
                required
                placeholder="Street, building, gate number, landmark"
                value={form.address}
                onChange={(e) => updateField("address", e.target.value)}
              />
            </div>

            <div className="field full">
              <label>Handling & Pickup Instructions</label>
              <textarea
                rows={2}
                placeholder="Packaging details, storage conditions, or gate instructions..."
                value={form.handlingNotes}
                onChange={(e) => updateField("handlingNotes", e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <button type="button" className="btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={busy}>
              <PlusCircle size={15} />
              {busy ? "Publishing..." : "Publish to Rescue Map"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}