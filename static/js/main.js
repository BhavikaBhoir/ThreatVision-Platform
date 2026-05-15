/* ─── ThreatVision — Core JS ──────────────────────────────────────────────── */

// ── Clock ─────────────────────────────────────────────────────────────────────
function updateClock() {
  const el = document.getElementById("tv-clock");
  if (!el) return;
  const now = new Date();
  el.textContent = now.toUTCString().replace("GMT","UTC");
}
setInterval(updateClock, 1000);
updateClock();

// ── Active nav ────────────────────────────────────────────────────────────────
document.querySelectorAll(".nav-link").forEach(link => {
  if (link.href === window.location.href) link.classList.add("active");
});

// ── Toast notifications ───────────────────────────────────────────────────────
function showToast(msg, type = "info", duration = 3000) {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }
  const icons = { success: "✅", error: "❌", info: "ℹ️" };
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type]||"ℹ️"}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = "0"; toast.style.transform = "translateX(20px)"; toast.style.transition = ".3s ease"; setTimeout(() => toast.remove(), 300); }, duration);
}

// ── Filter pills ──────────────────────────────────────────────────────────────
document.querySelectorAll(".filter-pills").forEach(group => {
  group.querySelectorAll(".pill").forEach(pill => {
    pill.addEventListener("click", () => {
      group.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      const event = new CustomEvent("pill-change", { detail: pill.dataset.filter, bubbles: true });
      group.dispatchEvent(event);
    });
  });
});

// ── API helper ────────────────────────────────────────────────────────────────
async function api(url, method = "GET", body = null) {
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ── Severity color helpers ────────────────────────────────────────────────────
function severityBadge(sev) {
  const map = { CRITICAL:"badge-critical", HIGH:"badge-high", MEDIUM:"badge-medium", LOW:"badge-low" };
  return `<span class="badge ${map[sev.toUpperCase()]||"badge-info"}">${sev}</span>`;
}

function cvssColor(score) {
  if (score >= 9) return "#ff1744";
  if (score >= 7) return "#ff6d00";
  if (score >= 4) return "#ffc400";
  return "#00e676";
}

function verdictClass(verdict) {
  if (!verdict) return "";
  if (verdict.toUpperCase() === "MALICIOUS")  return "malicious";
  if (verdict.toUpperCase() === "SUSPICIOUS") return "suspicious";
  return "clean";
}

function verdictEmoji(verdict) {
  if (!verdict) return "❓";
  if (verdict.toUpperCase() === "MALICIOUS")  return "☠️";
  if (verdict.toUpperCase() === "SUSPICIOUS") return "⚠️";
  return "✅";
}

// ── Number formatter ──────────────────────────────────────────────────────────
function fmt(n) {
  if (n >= 1000000) return (n/1000000).toFixed(1) + "M";
  if (n >= 1000)    return (n/1000).toFixed(1) + "K";
  return n;
}

// ── Animated counter ──────────────────────────────────────────────────────────
function animateCount(el, target, duration = 1200) {
  const start = 0;
  const step  = target / (duration / 16);
  let current = start;
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = fmt(Math.floor(current));
    if (current >= target) clearInterval(timer);
  }, 16);
}

// ── Score fill animation ──────────────────────────────────────────────────────
function animateScore(el, score) {
  el.style.width = "0%";
  setTimeout(() => { el.style.width = score + "%"; }, 100);
  if (score > 50) el.className = "score-fill danger";
  else if (score > 20) el.className = "score-fill warn";
  else el.className = "score-fill safe";
}
