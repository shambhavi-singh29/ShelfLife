import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  KeyRound,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Star,
  UserCheck,
  X
} from "lucide-react";
import {
  API_BASE,
  formatCountdown,
  formatRelativeTime,
  getLiveUrgency,
  getStatusLabel
} from "../utils/formatters";

export default function BatchModal({
  batch,
  role,
  nowMs,
  onClose,
  onBatchUpdated
}) {
  const [ngoName, setNgoName] = useState("Asha Shelter Network");
  const [coordinator, setCoordinator] = useState("Ananya Verma");
  const [phone, setPhone] = useState("+91 98450 90122");
  const [verifyCode, setVerifyCode] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  if (!batch) return null;

  const urgency = getLiveUrgency(batch.expiresAt, batch.status, nowMs);
  const countdown = formatCountdown(batch.expiresAt, batch.status, nowMs);

  const handleClaim = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/batches/${batch.id}/claim`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ngoName, coordinator, phone })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not claim batch.");
      setNotice(`Batch locked! Your 6-digit pickup code is ${data.batch.pickupCode}.`);
      onBatchUpdated(data.batch, `Claimed ${data.batch.id} — Pickup Code: ${data.batch.pickupCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyPickup = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/batches/${batch.id}/verify-pickup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: verifyCode })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed.");
      setVerifyCode("");
      setNotice("Pickup verified! Social-Impact Ledger updated.");
      onBatchUpdated(data.batch, `Pickup verified for ${data.batch.id} (+${data.batch.quantity} ${data.batch.unit})`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleRelease = async () => {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/batches/${batch.id}/release`, {
        method: "POST"
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not release claim.");
      setNotice("Claim released. Batch is available for other NGOs.");
      onBatchUpdated(data.batch, `Released claim on ${data.batch.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const reviewerName = batch.claimedBy?.ngoName || ngoName;
      const res = await fetch(`${API_BASE}/batches/${batch.id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ngoName: reviewerName,
          rating: Number(reviewRating),
          comment: reviewComment
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit review.");
      setReviewComment("");
      setNotice("Partner reliability rating saved.");
      onBatchUpdated(data.batch, `Review posted for ${data.batch.donorName}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const step1Class = "step-box done";
  const step2Class =
    batch.status === "PICKED_UP"
      ? "step-box done"
      : batch.status === "CLAIMED"
      ? "step-box current"
      : "step-box";
  const step3Class = batch.status === "PICKED_UP" ? "step-box done" : "step-box";

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span className="batch-id">{batch.id}</span>
              <span className={`pill status-${batch.status}`}>
                {getStatusLabel(batch.status)}
              </span>
              <span className={`countdown-pill ${urgency}`}>
                <Clock size={12} /> {countdown}
              </span>
            </div>
            <h3>{batch.title}</h3>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {/* Live 3-Stage Status Tracker */}
          <div className="status-stepper">
            <div className={step1Class}>
              <Package size={15} /> 1. Available
            </div>
            <div className={step2Class}>
              <ShieldCheck size={15} /> 2. Claimed
            </div>
            <div className={step3Class}>
              <CheckCircle2 size={15} /> 3. Picked Up
            </div>
          </div>

          {/* Batch Summary */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "150px 1fr",
              gap: 14,
              alignItems: "start"
            }}
          >
            <img
              src={batch.imageUrl}
              alt={batch.title}
              style={{
                width: "100%",
                height: 120,
                objectFit: "cover",
                borderRadius: 10,
                border: "1px solid var(--border)"
              }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13.5 }}>
              <div>
                <strong>Donor:</strong> {batch.donorName} ({batch.donorType}) ·{" "}
                <span style={{ color: "var(--amber)", fontWeight: 700 }}>
                  ★ {Number(batch.donorRating || 5).toFixed(1)}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <Package size={14} />
                <strong>
                  {batch.quantity} {batch.unit}
                </strong>{" "}
                (~{batch.estimatedKg} kg diverted) · {batch.category}
              </div>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 5 }}>
                <MapPin size={14} style={{ marginTop: 2, flexShrink: 0 }} />
                <span>
                  {batch.address} ({batch.pincode || batch.city})
                </span>
              </div>
              {batch.donorPhone && (
                <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <Phone size={14} /> {batch.donorPhone}
                </div>
              )}
            </div>
          </div>

          {batch.handlingNotes && (
            <div className="info-panel">
              <strong>Handling & Dispatch Notes:</strong> {batch.handlingNotes}
            </div>
          )}

          {error && <div className="alert-banner">{error}</div>}
          {notice && <div className="success-banner">{notice}</div>}

          {/* STAGE 1: AVAILABLE -> Atomic NGO Claim */}
          {batch.status === "AVAILABLE" && (
            <div className="info-panel" style={{ background: "#ffffff" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 10
                }}
              >
                <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <ShieldCheck size={16} color="var(--emerald)" />
                  Atomic NGO Claim Lock
                </strong>
                <span style={{ fontSize: 12, color: "var(--muted)" }}>
                  Prevents double-booking
                </span>
              </div>

              {role === "NGO" ? (
                <form onSubmit={handleClaim} className="form-grid">
                  <div className="field">
                    <label>Verified NGO Name</label>
                    <input
                      required
                      value={ngoName}
                      onChange={(e) => setNgoName(e.target.value)}
                    />
                  </div>
                  <div className="field">
                    <label>Pickup Coordinator</label>
                    <input
                      required
                      value={coordinator}
                      onChange={(e) => setCoordinator(e.target.value)}
                    />
                  </div>
                  <div className="field full">
                    <label>Coordinator Phone</label>
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div className="field full">
                    <button type="submit" className="btn-primary" disabled={busy}>
                      <UserCheck size={15} />
                      {busy ? "Locking Batch..." : "Claim Batch & Generate 6-Digit Code"}
                    </button>
                  </div>
                </form>
              ) : (
                <p style={{ margin: 0, color: "var(--muted)", fontSize: 13 }}>
                  You are currently in <strong>Donor View</strong>. Switch to{" "}
                  <strong>NGO View</strong> in the top bar to atomically claim this batch
                  and generate a 6-digit pickup code.
                </p>
              )}
            </div>
          )}

          {/* STAGE 2: CLAIMED -> 6-Digit Pickup Verification */}
          {batch.status === "CLAIMED" && (
            <>
              <div className="pickup-code-box">
                <div>
                  <div style={{ fontSize: 11.5, color: "#94a3b8", textTransform: "uppercase", fontWeight: 700 }}>
                    Claimed By {batch.claimedBy?.ngoName}
                  </div>
                  <div style={{ fontSize: 13, marginTop: 3 }}>
                    Coordinator: {batch.claimedBy?.coordinator}{" "}
                    {batch.claimedBy?.phone ? `· ${batch.claimedBy.phone}` : ""}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#94a3b8", marginTop: 4 }}>
                    Show this 6-digit verification code to the donor at handoff
                  </div>
                </div>
                <div className="pickup-code-digits">{batch.pickupCode}</div>
              </div>

              <div className="info-panel" style={{ background: "#ffffff" }}>
                <strong style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                  <KeyRound size={15} color="var(--emerald)" />
                  Donor Handoff Verification
                </strong>
                <form
                  onSubmit={handleVerifyPickup}
                  style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}
                >
                  <input
                    style={{
                      flex: 1,
                      minWidth: 180,
                      padding: "9px 12px",
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      fontFamily: "var(--mono)",
                      fontSize: 15,
                      letterSpacing: "0.18em"
                    }}
                    maxLength={6}
                    placeholder="Enter 6-digit code"
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                  <button type="submit" className="btn-primary" disabled={busy}>
                    <CheckCircle2 size={15} />
                    {busy ? "Verifying..." : "Verify & Complete Pickup"}
                  </button>
                  <button
                    type="button"
                    className="btn-danger-outline"
                    disabled={busy}
                    onClick={handleRelease}
                  >
                    Release Claim
                  </button>
                </form>
              </div>
            </>
          )}

          {/* STAGE 3: PICKED UP -> Confirmation & Partner Trust Reviews */}
          {batch.status === "PICKED_UP" && (
            <div className="success-banner">
              Handoff completed by <strong>{batch.claimedBy?.ngoName}</strong>{" "}
              {batch.pickedUpAt ? `(${formatRelativeTime(batch.pickedUpAt)})` : ""} —{" "}
              {batch.quantity} {batch.unit} logged to the public Social-Impact Ledger.
            </div>
          )}

          {/* Partner Trust Ratings & Reviews */}
          <div className="info-panel" style={{ background: "#ffffff" }}>
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <Star size={15} color="var(--amber)" />
              Partner Reliability & Feedback ({batch.reviews?.length || 0})
            </strong>

            {batch.status === "PICKED_UP" && (
              <form
                onSubmit={handleReviewSubmit}
                style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}
              >
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <select
                    className="select-input"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(e.target.value)}
                  >
                    <option value={5}>★★★★★ (5 - Excellent Handoff)</option>
                    <option value={4}>★★★★☆ (4 - Smooth)</option>
                    <option value={3}>★★★☆☆ (3 - Average)</option>
                    <option value={2}>★★☆☆☆ (2 - Delayed)</option>
                    <option value={1}>★☆☆☆☆ (1 - Issue)</option>
                  </select>
                  <input
                    style={{
                      flex: 1,
                      minWidth: 200,
                      padding: "8px 11px",
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      fontSize: 13
                    }}
                    placeholder="Add brief handoff / packaging feedback..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                  />
                  <button type="submit" className="btn-dark" disabled={busy}>
                    Post Rating
                  </button>
                </div>
              </form>
            )}

            {batch.reviews && batch.reviews.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {batch.reviews.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      padding: "9px 11px",
                      background: "var(--surface-alt)",
                      borderRadius: 8,
                      border: "1px solid var(--border)",
                      fontSize: 13
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                      <strong>{r.ngoName}</strong>
                      <span style={{ color: "var(--amber)", fontWeight: 700 }}>
                        {"★".repeat(r.rating)}
                      </span>
                    </div>
                    <div style={{ color: "var(--ink-soft)" }}>{r.comment}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 12.5, color: "var(--muted)" }}>
                No handoff reviews logged for this batch yet. Complete a pickup to leave a partner reliability rating.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}