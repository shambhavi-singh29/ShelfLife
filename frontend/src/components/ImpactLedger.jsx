import { ArrowLeft, Leaf, ShieldCheck } from "lucide-react";
import { formatRelativeTime } from "../utils/formatters";

export default function ImpactLedger({ impact, onBackToMap }) {
  if (!impact) {
    return (
      <div className="ledger-page">
        <div className="empty-state">Loading live Social-Impact Ledger...</div>
      </div>
    );
  }

  const maxCategoryVolume = Math.max(
    1,
    ...(impact.byCategory || []).map(
      (c) => c.activeCount + c.claimedCount + Math.ceil((c.rescuedUnits || 0) / 15)
    )
  );

  return (
    <div className="ledger-page">
      <div className="ledger-hero">
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: "#34d399",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              marginBottom: 8
            }}
          >
            <Leaf size={14} /> Public Social-Impact Ledger
          </div>
          <h2>Verified Surplus Rescues Across the Network</h2>
          <p>
            Every 6-digit pickup handoff verified on ShelfLife updates this live ledger—tracking
            perishables and essentials diverted from waste straight to registered shelters and NGOs.
          </p>
        </div>

        <button type="button" className="btn-primary" onClick={onBackToMap}>
          <ArrowLeft size={15} /> Back to Rescue Map
        </button>
      </div>

      {/* Primary Impact KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <span>Total Units Rescued</span>
          <strong style={{ color: "var(--emerald)" }}>
            {impact.totalUnitsRescued.toLocaleString()}
          </strong>
        </div>
        <div className="kpi-card">
          <span>Waste Diverted</span>
          <strong>{impact.totalKgDiverted.toLocaleString()} kg</strong>
        </div>
        <div className="kpi-card">
          <span>Est. CO₂ Avoided</span>
          <strong>{impact.co2AvoidedKg.toLocaleString()} kg</strong>
        </div>
        <div className="kpi-card">
          <span>Active Partner NGOs</span>
          <strong>{impact.activeNgos}</strong>
        </div>
      </div>

      {/* Category Breakdown + Verified Rescue Log */}
      <div className="ledger-grid">
        <div className="panel-card">
          <h3>Live Supply Breakdown by Category</h3>
          {(impact.byCategory || []).map((item) => {
            const score =
              item.activeCount +
              item.claimedCount +
              Math.ceil((item.rescuedUnits || 0) / 15);
            const widthPct = Math.max(12, Math.round((score / maxCategoryVolume) * 100));

            return (
              <div key={item.category} className="cat-row">
                <div className="cat-row-top">
                  <span>{item.category}</span>
                  <span style={{ color: "var(--muted)", fontWeight: 500 }}>
                    {item.activeCount} open · {item.claimedCount} claimed ·{" "}
                    <strong style={{ color: "var(--emerald)" }}>
                      {item.rescuedUnits} rescued
                    </strong>
                  </span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${widthPct}%` }} />
                </div>
              </div>
            );
          })}

          <div className="info-panel" style={{ marginTop: 18 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700 }}>
              <ShieldCheck size={15} color="var(--emerald)" />
              Atomic Claim Integrity
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 12.5, color: "var(--ink-soft)" }}>
              {impact.completedPickups} total verified handoffs completed. Currently tracking{" "}
              <strong>{impact.liveAvailable}</strong> open batches (
              <strong style={{ color: "var(--crimson)" }}>{impact.criticalCount} critical</strong>)
              and <strong>{impact.liveClaimed}</strong> locked in transit.
            </p>
          </div>
        </div>

        <div className="panel-card">
          <h3>Recent Verified Pickups</h3>
          {impact.recentRescues && impact.recentRescues.length > 0 ? (
            <div style={{ overflowX: "auto" }}>
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>Category</th>
                    <th>Volume</th>
                    <th>Donor → NGO</th>
                    <th>Verified</th>
                  </tr>
                </thead>
                <tbody>
                  {impact.recentRescues.map((row) => (
                    <tr key={row.id}>
                      <td style={{ fontFamily: "var(--mono)", fontWeight: 700 }}>{row.id}</td>
                      <td>{row.category}</td>
                      <td style={{ fontFamily: "var(--mono)", fontWeight: 600 }}>
                        {row.quantity} {row.unit}
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{row.donorName}</div>
                        <div style={{ fontSize: 12, color: "var(--muted)" }}>
                          → {row.ngoName} ({row.city})
                        </div>
                      </td>
                      <td style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>
                        {formatRelativeTime(row.pickedUpAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              Complete a 6-digit pickup verification on the Rescue Map to log a new rescue here.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}