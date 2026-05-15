/* ─── CVE Feed JS ─────────────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", async () => {
  let allCves = [];
  let activeFilter = "ALL";

  try {
    allCves = await api("/api/cves");
    renderCves(allCves);
  } catch (e) {
    showToast("Failed to load CVE feed", "error");
  }

  // Filter pills
  document.querySelector(".filter-pills").addEventListener("pill-change", e => {
    activeFilter = e.detail;
    const filtered = activeFilter === "ALL"
      ? allCves
      : allCves.filter(c => c.severity === activeFilter);
    renderCves(filtered);
  });

  // Search
  document.getElementById("cve-search").addEventListener("input", e => {
    const q = e.target.value.toLowerCase();
    const filtered = allCves.filter(c =>
      (activeFilter === "ALL" || c.severity === activeFilter) &&
      (c.id.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.vendor.toLowerCase().includes(q))
    );
    renderCves(filtered);
  });

  function renderCves(cves) {
    const tbody = document.getElementById("cve-tbody");
    if (!cves.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:40px;">No CVEs match your filter</td></tr>`;
      return;
    }
    tbody.innerHTML = cves.map(c => {
      const cvssColor2 = cvssColor(c.cvss);
      const pct = (c.cvss / 10 * 100).toFixed(0);
      return `
      <tr>
        <td><span class="mono" style="color:var(--accent)">${c.id}</span></td>
        <td>${c.desc}</td>
        <td>${severityBadge(c.severity)}</td>
        <td>
          <div class="cvss-bar">
            <span class="mono" style="color:${cvssColor2};min-width:30px">${c.cvss}</span>
            <div class="cvss-track"><div class="cvss-fill" style="width:${pct}%;background:${cvssColor2}"></div></div>
          </div>
        </td>
        <td><span style="color:var(--text-muted)">${c.vendor}</span> / ${c.product}</td>
        <td><span class="mono" style="color:var(--text-muted);font-size:11px">${c.date}</span></td>
      </tr>`;
    }).join("");
  }
});
