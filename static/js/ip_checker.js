/* ─── IP Checker JS ───────────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  const btn   = document.getElementById("check-btn");
  const input = document.getElementById("ip-input");
  const panel = document.getElementById("result-panel");

  btn.addEventListener("click", checkIP);
  input.addEventListener("keydown", e => { if (e.key === "Enter") checkIP(); });

  // Quick-fill demo IPs
  document.querySelectorAll(".demo-ip").forEach(el => {
    el.addEventListener("click", () => { input.value = el.dataset.ip; checkIP(); });
  });

  async function checkIP() {
    const ip = input.value.trim();
    if (!ip) { showToast("Enter an IP address", "error"); return; }

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Scanning...';
    panel.classList.remove("show");

    try {
      const data = await api("/api/check-ip", "POST", { ip });
      renderResult(data);
      panel.classList.add("show");
      showToast(`Scan complete for ${ip}`, "success");
    } catch (e) {
      showToast("Scan failed. Try again.", "error");
    } finally {
      btn.disabled = false;
      btn.innerHTML = '🔍 Scan IP';
    }
  }

  function renderResult(d) {
    const vc = verdictClass(d.verdict);
    document.getElementById("res-icon").className = `result-icon ${vc}`;
    document.getElementById("res-icon").textContent = verdictEmoji(d.verdict);
    document.getElementById("res-ip").textContent      = d.ip;
    document.getElementById("res-verdict").innerHTML   = `<span class="badge badge-${vc}">${d.verdict}</span>`;
    document.getElementById("res-country").textContent = d.country || "Unknown";
    document.getElementById("res-isp").textContent     = d.isp || "Unknown";
    document.getElementById("res-reports").textContent = d.total_reports || 0;
    document.getElementById("res-last").textContent    = d.last_reported === "Never" ? "Never" : new Date(d.last_reported).toLocaleDateString();
    document.getElementById("res-score-val").textContent = d.abuse_score + "%";

    const fill = document.getElementById("score-fill");
    animateScore(fill, d.abuse_score);

    const tagsEl = document.getElementById("res-tags");
    tagsEl.innerHTML = (d.tags && d.tags.length)
      ? d.tags.map(t => `<span class="tag">${t}</span>`).join("")
      : '<span style="color:var(--text-muted);font-size:12px;">No threat tags</span>';

    document.getElementById("res-mock").style.display = d.real ? "none" : "block";
  }
});
