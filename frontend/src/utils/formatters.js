export const API_BASE = "http://localhost:8080/api";

export function formatCountdown(expiresAt, status, nowMs = Date.now()) {
  if (status === "PICKED_UP") return "Rescued";

  const remaining = new Date(expiresAt).getTime() - nowMs;
  if (status === "EXPIRED" || remaining <= 0) return "Expired";

  const totalSec = Math.floor(remaining / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  const pad = (n) => String(n).padStart(2, "0");

  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(mins)}m`;
  }
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
}

export function getLiveUrgency(expiresAt, status, nowMs = Date.now()) {
  if (status === "PICKED_UP") return "COMPLETED";
  const remainingMs = new Date(expiresAt).getTime() - nowMs;
  if (status === "EXPIRED" || remainingMs <= 0) return "EXPIRED";

  const hours = remainingMs / (1000 * 60 * 60);
  if (hours <= 2) return "CRITICAL";
  if (hours <= 6) return "HIGH";
  if (hours <= 24) return "MODERATE";
  return "STANDARD";
}

export function getStatusLabel(status) {
  switch (status) {
    case "AVAILABLE":
      return "Available";
    case "CLAIMED":
      return "Claimed";
    case "PICKED_UP":
      return "Picked Up";
    case "EXPIRED":
      return "Expired";
    default:
      return status;
  }
}

export function getPinColor(status, urgency) {
  if (status === "PICKED_UP") return "#2563eb";
  if (status === "CLAIMED") return "#d97706";
  if (status === "EXPIRED") return "#64748b";
  if (urgency === "CRITICAL") return "#dc2626";
  if (urgency === "HIGH") return "#ea580c";
  return "#059669";
}

export function formatRelativeTime(isoString) {
  if (!isoString) return "";
  const diffMin = Math.max(
    1,
    Math.round((Date.now() - new Date(isoString).getTime()) / 60000)
  );
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}