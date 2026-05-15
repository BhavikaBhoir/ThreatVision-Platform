/* ─── Dashboard JS ────────────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", async () => {
  try {
    const stats = await api("/api/dashboard-stats");
    renderStats(stats);
    renderTrendChart(stats);
    renderThreatTypeChart(stats);
    renderSeverityHistoryChart(stats);
  } catch (e) {
    showToast("Failed to load dashboard data", "error");
  }
});

function renderStats(s) {
  const fields = [
    { id: "stat-total",    val: s.total_threats },
    { id: "stat-critical", val: s.critical },
    { id: "stat-high",     val: s.high },
    { id: "stat-medium",   val: s.medium },
    { id: "stat-low",      val: s.low },
    { id: "stat-cves",     val: s.new_cves_today },
    { id: "stat-iocs",     val: s.active_iocs },
    { id: "stat-blocked",  val: s.blocked_ips },
  ];
  fields.forEach(f => {
    const el = document.getElementById(f.id);
    if (el) animateCount(el, f.val);
  });
}

function renderTrendChart(s) {
  const ctx = document.getElementById("trend-chart");
  if (!ctx) return;
  const labels = ["Apr 3","Apr 10","Apr 17","Apr 24","May 1","May 5","May 7","May 8","May 9","May 10","May 12","May 14"];
  new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Threats Detected",
        data: s.trend,
        borderColor: "#00d4ff",
        backgroundColor: "rgba(0,212,255,.08)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "#00d4ff",
        pointRadius: 4,
        pointHoverRadius: 6,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: "rgba(26,48,80,.5)" }, ticks: { color: "#4a6990", font: { family: "'Share Tech Mono'" } } },
        y: { grid: { color: "rgba(26,48,80,.5)" }, ticks: { color: "#4a6990", font: { family: "'Share Tech Mono'" } } }
      }
    }
  });
}

function renderThreatTypeChart(s) {
  const ctx = document.getElementById("type-chart");
  if (!ctx) return;
  const types = s.threat_types;
  new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: Object.keys(types),
      datasets: [{
        data: Object.values(types),
        backgroundColor: ["#ff1744","#ff6d00","#ffc400","#00e676","#a855f7"],
        borderWidth: 0,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: "right", labels: { color: "#e0eeff", font: { family: "'Exo 2'" }, padding: 12, boxWidth: 12 } }
      },
      cutout: "65%"
    }
  });
}

function renderSeverityHistoryChart(s) {
  const ctx = document.getElementById("history-chart");
  if (!ctx) return;
  const h = s.severity_history;
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: h.labels,
      datasets: [
        { label: "Critical", data: h.critical, backgroundColor: "rgba(255,23,68,.8)" },
        { label: "High",     data: h.high,     backgroundColor: "rgba(255,109,0,.8)" },
        { label: "Medium",   data: h.medium,   backgroundColor: "rgba(255,196,0,.8)" },
        { label: "Low",      data: h.low,      backgroundColor: "rgba(0,230,118,.8)" },
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#e0eeff", font: { family: "'Exo 2'" }, boxWidth: 12 } }
      },
      scales: {
        x: { stacked: true, grid: { color: "rgba(26,48,80,.4)" }, ticks: { color: "#4a6990", font: { family: "'Share Tech Mono'" } } },
        y: { stacked: true, grid: { color: "rgba(26,48,80,.4)" }, ticks: { color: "#4a6990", font: { family: "'Share Tech Mono'" } } }
      }
    }
  });
}
