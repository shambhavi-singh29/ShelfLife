import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  Clock,
  Leaf,
  Map,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Star
} from "lucide-react";
import RescueMap from "./components/RescueMap";
import BatchModal from "./components/BatchModal";
import PostBatchModal from "./components/PostBatchModal";
import ImpactLedger from "./components/ImpactLedger";
import {
  API_BASE,
  formatCountdown,
  getLiveUrgency,
  getStatusLabel
} from "./utils/formatters";

const CATEGORIES = ["All", "Food", "Medicine", "Books", "Relief"];

export default function App() {
  const [view, setView] = useState("map");
  const [role, setRole] = useState("NGO");
  const [batches, setBatches] = useState([]);
  const [knownCities, setKnownCities] = useState([]);
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nowMs, setNowMs] = useState(() => Date.now());

  // Filters & sorting
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("ALL");
  const [city, setCity] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("urgency");

  // Selection & modals
  const [selectedId, setSelectedId] = useState(null);
  const [activeBatch, setActiveBatch] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Tick every second for live expiry countdown timers
  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchImpact = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/impact`);
      if (!res.ok) return;
      const data = await res.json();
      setImpact(data);
    } catch {
      // Backend reachability error is handled in fetchBatches
    }
  }, []);

  const fetchBatches = useCallback(async () => {
    try {
      setError("");
      const params = new URLSearchParams();
      if (category !== "All") params.set("category", category);
      if (status !== "ALL") params.set("status", status);
      if (city !== "All") params.set("city", city);
      if (search.trim()) params.set("search", search.trim());
      if (sort) params.set("sort", sort);

      const res = await fetch(`${API_BASE}/batches?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load surplus batches.");
      const data = await res.json();
      const list = data.batches || [];
      setBatches(list);

      setKnownCities((prev) => {
        const merged = new Set(prev);
        list.forEach((item) => {
          if (item.city) merged.add(item.city);
        });
        return Array.from(merged).sort();
      });
    } catch {
      setError(
        "Could not reach the ShelfLife backend at http://localhost:8080. Make sure npm run dev is running in your backend terminal."
      );
    } finally {
      setLoading(false);
    }
  }, [category, status, city, search, sort]);

  useEffect(() => {
    fetchImpact();
  }, [fetchImpact]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBatches();
    }, 150);
    return () => clearTimeout(timer);
  }, [fetchBatches]);

  const handleSelectBatch = useCallback((id) => {
    setSelectedId(id);
  }, []);

  const handleOpenModal = useCallback((batch) => {
    setSelectedId(batch.id);
    setActiveBatch(batch);
  }, []);

  const handleBatchUpdated = useCallback(
    async (updatedBatch, message) => {
      setActiveBatch(updatedBatch);
      setBatches((prev) =>
        prev.map((item) => (item.id === updatedBatch.id ? updatedBatch : item))
      );
      await Promise.all([fetchBatches(), fetchImpact()]);
      if (message) showToast(message);
    },
    [fetchBatches, fetchImpact, showToast]
  );

  const handleBatchCreated = useCallback(
    async (createdBatch) => {
      if (createdBatch.city) {
        setKnownCities((prev) =>
          Array.from(new Set([...prev, createdBatch.city])).sort()
        );
      }
      setSelectedId(createdBatch.id);
      setView("map");
      await Promise.all([fetchBatches(), fetchImpact()]);
      showToast(`Published ${createdBatch.id} onto the live rescue map.`);
    },
    [fetchBatches, fetchImpact, showToast]
  );

  const handleResetDemo = async () => {
    try {
      const res = await fetch(`${API_BASE}/reset`, { method: "POST" });
      if (!res.ok) throw new Error("Reset failed.");
      const data = await res.json();
      setCategory("All");
      setStatus("ALL");
      setCity("All");
      setSearch("");
      setSort("urgency");
      setSelectedId(null);
      setActiveBatch(null);
      setBatches(data.batches || []);
      setImpact(data.impact || null);
      showToast("Demo batches and impact ledger reset.");
    } catch {
      showToast("Could not reset demo data. Check that the backend is running.");
    }
  };

  return (
    <div className="app-shell">
      {/* Top Navigation */}
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Leaf size={18} />
          </div>
          <div className="brand-text">
            <h1>ShelfLife</h1>
            <span>Surplus-to-NGO Rescue Map</span>
          </div>
        </div>

        <nav className="nav-tabs" aria-label="Primary views">
          <button
            type="button"
            className={`nav-tab ${view === "map" ? "active" : ""}`}
            onClick={() => setView("map")}
          >
             Rescue Map
          </button>
          <button
            type="button"
            className={`nav-tab ${view === "ledger" ? "active" : ""}`}
            onClick={() => {
              fetchImpact();
              setView("ledger");
            }}
          >
            <Activity size={15} /> Impact Ledger
          </button>
        </nav>

        <div className="topbar-actions">
          <div className="role-toggle" role="group" aria-label="Switch active role">
            <button
              type="button"
              className={`role-btn ${role === "NGO" ? "active" : ""}`}
              onClick={() => setRole("NGO")}
            >
              NGO View
            </button>
            <button
              type="button"
              className={`role-btn ${role === "DONOR" ? "active" : ""}`}
              onClick={() => setRole("DONOR")}
            >
              Donor View
            </button>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => setShowPostModal(true)}
          >
            <Plus size={15} /> Post Surplus
          </button>

          <button
            type="button"
            className="btn-ghost-dark"
            onClick={handleResetDemo}
            title="Reset demo rescue data"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </header>

      {/* Live Impact Strip */}
      <section className="metrics-strip" aria-label="Live network metrics">
        <div className="metric-pill">
          <span className="metric-label">Units Rescued</span>
          <span className="metric-value emerald">
            {impact ? impact.totalUnitsRescued.toLocaleString() : "—"}
          </span>
        </div>
        <div className="metric-pill">
          <span className="metric-label">Waste Diverted</span>
          <span className="metric-value">
            {impact ? `${impact.totalKgDiverted.toLocaleString()} kg` : "—"}
          </span>
        </div>
        <div className="metric-pill">
          <span className="metric-label">Open Batches</span>
          <span className="metric-value">
            {impact ? impact.liveAvailable : "—"}
          </span>
        </div>
        <div className="metric-pill">
          <span className="metric-label">Critical (&lt;2h)</span>
          <span className="metric-value crimson">
            {impact ? impact.criticalCount : "—"}
          </span>
        </div>
        <div className="metric-pill">
          <span className="metric-label">Active NGOs</span>
          <span className="metric-value">
            {impact ? impact.activeNgos : "—"}
          </span>
        </div>
      </section>

      {view === "ledger" ? (
        <ImpactLedger impact={impact} onBackToMap={() => setView("map")} />
      ) : (
        <>
          {/* Filter Toolbar */}
          <div className="filter-bar">
            <div className="search-box">
              <Search size={15} color="#64748b" />
              <input
                placeholder="Search item, donor, area, pincode, or batch ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="chip-group" role="group" aria-label="Filter by category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`filter-chip ${category === cat ? "active" : ""}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <select
              className="select-input"
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="CLAIMED">Claimed</option>
              <option value="PICKED_UP">Picked Up</option>
            </select>

            <select
              className="select-input"
              aria-label="Filter by city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="All">All Cities</option>
              {knownCities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              className="select-input"
              aria-label="Sort batches"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="urgency">Sort: Most Urgent</option>
              <option value="quantity">Sort: Highest Volume</option>
              <option value="newest">Sort: Newest First</option>
            </select>
          </div>

          {/* Split-Screen Rescue Workspace */}
          <main className="split-workspace">
            <section className="cards-pane">
              <div className="pane-header">
                <div>
                  <h2>
                    Live Rescue Queue ({batches.length})
                  </h2>
                  <span className="pane-sub">
                    {role === "NGO"
                      ? "Viewing as Verified NGO — click any open batch to claim & lock"
                      : "Viewing as Donor — post surplus batches or verify 6-digit handoff codes"}
                  </span>
                </div>
              </div>

              {error && <div className="alert-banner">{error}</div>}

              {loading ? (
                <div className="empty-state">Loading live surplus batches...</div>
              ) : batches.length === 0 ? (
                <div className="empty-state">
                  No surplus batches match your current filters. Clear a filter or post a new batch.
                </div>
              ) : (
                batches.map((batch) => {
                  const urgency = getLiveUrgency(batch.expiresAt, batch.status, nowMs);
                  const displayStatus =
                    batch.status === "AVAILABLE" && urgency === "EXPIRED"
                      ? "EXPIRED"
                      : batch.status;
                  const countdown = formatCountdown(
                    batch.expiresAt,
                    displayStatus,
                    nowMs
                  );

                  return (
                    <article
                      key={batch.id}
                      className={`batch-card ${selectedId === batch.id ? "selected" : ""}`}
                      onClick={() => handleOpenModal(batch)}
                    >
                      <div className="batch-thumb-wrap">
                        <img
                          className="batch-thumb"
                          src={batch.imageUrl}
                          alt={batch.title}
                        />
                        <span className="category-tag">{batch.category}</span>
                      </div>

                      <div className="batch-body">
                        <div className="batch-top-row">
                          <span className="batch-id">{batch.id}</span>
                          <div className="badge-row">
                            <span className={`pill status-${displayStatus}`}>
                              {getStatusLabel(displayStatus)}
                            </span>
                            <span className={`countdown-pill ${urgency}`}>
                              <Clock size={11} /> {countdown}
                            </span>
                          </div>
                        </div>

                        <h3 className="batch-title">{batch.title}</h3>

                        <div className="batch-meta">
                          <span className="meta-item">
                            <ShieldCheck size={13} color="#059669" />
                            {batch.donorName}
                          </span>
                          <span className="meta-item">
                            <MapPin size={13} />
                            {batch.area}, {batch.city}
                          </span>
                          <span className="meta-item" style={{ color: "#b45309", fontWeight: 600 }}>
                            <Star size={12} fill="#d97706" color="#d97706" />
                            {Number(batch.donorRating || 5).toFixed(1)}
                          </span>
                        </div>

                        <div className="batch-footer">
                          <span className="qty-badge">
                            <Package size={13} style={{ verticalAlign: "-2px", marginRight: 4 }} />
                            {batch.quantity} {batch.unit} · ~{batch.estimatedKg} kg
                          </span>

                          <button
                            type="button"
                            className={
                              displayStatus === "AVAILABLE" ? "btn-primary" : "btn-outline"
                            }
                            style={{ padding: "6px 11px", fontSize: 12 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenModal(batch);
                            }}
                          >
                            {displayStatus === "AVAILABLE"
                              ? role === "NGO"
                                ? "Claim Batch"
                                : "Inspect"
                              : displayStatus === "CLAIMED"
                              ? "Verify Code"
                              : "View Record"}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </section>

            <RescueMap
              batches={batches}
              selectedId={selectedId}
              nowMs={nowMs}
              onSelectBatch={handleSelectBatch}
              onOpenModal={handleOpenModal}
            />
          </main>
        </>
      )}

      {activeBatch && (
        <BatchModal
          batch={activeBatch}
          role={role}
          nowMs={nowMs}
          onClose={() => setActiveBatch(null)}
          onBatchUpdated={handleBatchUpdated}
        />
      )}

      {showPostModal && (
        <PostBatchModal
          onClose={() => setShowPostModal(false)}
          onBatchCreated={handleBatchCreated}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}