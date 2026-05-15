/* ─── Domain Checker JS ───────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  const btn   = document.getElementById("check-btn");
  const input = document.getElementById("domain-input");
  const panel = document.getElementById("result-panel");

  btn.addEventListener("click", checkDomain);
  input.addEventListener("keydown", e => { if (e.key === "Enter") checkDomain(); });

  document.querySelectorAll(".demo-domain").forEach(el => {
    el.addEventListener("click", () => { input.value = el.dataset.domain; checkDomain(); });
  });

  async function checkDomain() {
    const domain = input.value.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
    if (!domain) { showToast("Enter a domain name", "error"); return; }
    input.value = domain;

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Analyzing...';
    panel.classList.remove("show");

    try {
      const data = await api("/api/check-domain", "POST", { domain });
      renderResult(data);
      panel.classList.add("show");
      showToast(`Analysis complete for ${domain}`, "success");
    } catch (e) {
      showToast("Analysis failed. Try again.", "error");
    } finally {
      btn.disabled = false;
      btn.innerHTML = '🔍 Analyze Domain';
    }
  }

  function renderResult(d) {
    const vc = verdictClass(d.verdict);
    document.getElementById("res-icon").className     = `result-icon ${vc}`;
    document.getElementById("res-icon").textContent   = verdictEmoji(d.verdict);
    document.getElementById("res-domain").textContent = d.domain;
    document.getElementById("res-verdict").innerHTML  = `<span class="badge badge-${vc}">${d.verdict}</span>`;

    document.getElementById("res-malicious").textContent  = d.malicious_engines;
    document.getElementById("res-suspicious").textContent = d.suspicious_engines;
    document.getElementById("res-total").textContent      = d.total_engines;
    document.getElementById("res-score-val").textContent  = d.reputation_score + "%";

    const fill = document.getElementById("score-fill");
    animateScore(fill, d.reputation_score);

    const catsEl = document.getElementById("res-categories");
    catsEl.innerHTML = (d.categories && d.categories.length)
      ? d.categories.map(c => `<span class="tag">${c}</span>`).join("")
      : '<span style="color:var(--text-muted);font-size:12px;">Uncategorized</span>';

    // engine pie
    const ctx = document.getElementById("engine-chart");
    if (ctx) {
      if (window._engineChart) window._engineChart.destroy();
      const clean = d.total_engines - d.malicious_engines - d.suspicious_engines;
      window._engineChart = new Chart(ctx, {
        type: "doughnut",
        data: {
          labels: ["Malicious","Suspicious","Clean"],
          datasets: [{ data: [d.malicious_engines, d.suspicious_engines, Math.max(0,clean)],
            backgroundColor: ["#ff1744","#ffc400","#00e676"], borderWidth: 0 }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: "70%",
          plugins: { legend: { labels: { color:"#e0eeff", font:{family:"'Exo 2'"}, boxWidth:10 } } } }
      });
    }

    document.getElementById("res-mock").style.display = d.real ? "none" : "block";
  }
});
