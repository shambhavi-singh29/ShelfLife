import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  formatCountdown,
  getLiveUrgency,
  getPinColor,
  getStatusLabel
} from "../utils/formatters";

export default function RescueMap({
  batches,
  selectedId,
  nowMs,
  onSelectBatch,
  onOpenModal
}) {
  const mapDivRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const hasFitInitialRef = useRef(false);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapDivRef.current || mapInstanceRef.current) return;

    const map = L.map(mapDivRef.current, {
      center: [12.9516, 77.6412],
      zoom: 12,
      zoomControl: true
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      hasFitInitialRef.current = false;
    };
  }, []);

  // Re-render pins whenever batches or selection change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds = [];

    batches.forEach((batch) => {
      if (typeof batch.lat !== "number" || typeof batch.lng !== "number") return;

      const urgency = getLiveUrgency(batch.expiresAt, batch.status, nowMs);
      const color = getPinColor(batch.status, urgency);
      const isSelected = batch.id === selectedId;
      const countdown = formatCountdown(batch.expiresAt, batch.status, nowMs);

      const marker = L.circleMarker([batch.lat, batch.lng], {
        radius: isSelected ? 12 : 9,
        fillColor: color,
        color: isSelected ? "#0f172a" : "#ffffff",
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.94
      });

      marker.bindTooltip(
        `<div style="font-family:Inter,sans-serif;font-size:12px;">
          <strong>${batch.id} · ${batch.category}</strong><br/>
          ${batch.title}<br/>
          <span style="color:${color};font-weight:700;">${getStatusLabel(batch.status)} · ${countdown}</span>
        </div>`,
        { direction: "top", offset: [0, -8] }
      );

      marker.on("click", () => {
        onSelectBatch(batch.id);
        onOpenModal(batch);
      });

      marker.addTo(layer);
      bounds.push([batch.lat, batch.lng]);
    });

    if (bounds.length > 0 && !hasFitInitialRef.current) {
      map.fitBounds(bounds, { padding: [45, 45], maxZoom: 13 });
      hasFitInitialRef.current = true;
    }
  }, [batches, selectedId, onSelectBatch, onOpenModal]);

  // Smoothly fly to selected card on the map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedId) return;
    const target = batches.find((b) => b.id === selectedId);
    if (target && typeof target.lat === "number" && typeof target.lng === "number") {
      map.flyTo([target.lat, target.lng], 13, { duration: 0.65 });
    }
  }, [selectedId, batches]);

  return (
    <div className="map-pane">
      <div ref={mapDivRef} className="map-container" />
      <div className="map-legend">
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#dc2626" }} />
          Critical (&lt;2h)
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#059669" }} />
          Available
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#d97706" }} />
          Claimed
        </span>
        <span className="legend-item">
          <span className="legend-dot" style={{ background: "#2563eb" }} />
          Picked Up
        </span>
      </div>
    </div>
  );
}