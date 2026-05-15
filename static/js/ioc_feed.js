/* ─── IOC Feed JS ─────────────────────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", async () => {
  let allIocs = [];
  let activeFilter = "ALL";

  try {
    allIocs = await api("/api/iocs");
    renderIocs(allIocs);
    updateCounts(allIocs);
  } catch (e) {
    showToast("Failed to load IOC feed", "error");
  }

  document.querySelector(".filter-pills").addEventListener("pill-change", e => {
    activeFilter = e.detail;
    const filtered = activeFilter === "ALL" ? allIocs : allIocs.filter(i => i.type.toUpperCase() === activeFilter);
    renderIocs(filtered);
  });

  document.getElementById("ioc-search").addEventListener("input", e => {
    const q = e.target.value.toLowerCase();
    const filtered = allIocs.filter(i =>
      (activeFilter === "ALL" || i.type.toUpperCase() === activeFilter) &&
      (i.value.toLowerCase().includes(q) || i.threat.toLowerCase().includes(q) || i.tags.join(" ").toLowerCase().includes(q))
    );
    renderIocs(filtered);
  });

  function typeClass(t) {
    const map = { IP:"ioc-type-ip", Domain:"ioc-type-domain", Hash:"ioc-type-hash", URL:"ioc-type-url" };
    return map[t] || "";
  }

  function renderIocs(iocs) {
    const tbody = document.getElementById("ioc-tbody");
    if (!iocs.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:40px;">No IOCs match your filter</td></tr>`;
      return;
    }
    tbody.innerHTML = iocs.map(i => `
      <tr>
        <td><span class="ioc-type ${typeClass(i.type)}">${i.type}</span></td>
        <td><span class="mono" style="font-size:12px;word-break:break-all;">${i.value}</span></td>
        <td>${i.threat}</td>
        <td>
          <div class="score-meter" style="width:80px">
            <div class="score-fill ${i.confidence > 80 ? 'danger' : i.confidence > 60 ? 'warn' : 'safe'}" style="width:${i.confidence}%"></div>
          </div>
          <span class="mono" style="font-size:11px;color:var(--text-muted)">${i.confidence}%</span>
        </td>
        <td>${i.tags.map(t => `<span class="tag">${t}</span>`).join("")}</td>
        <td><span class="mono" style="color:var(--text-muted);font-size:11px">${i.date}</span></td>
      </tr>`
    ).join("");
  }

  function updateCounts(iocs) {
    const counts = { IP:0, Domain:0, Hash:0, URL:0 };
    iocs.forEach(i => { if (counts[i.type] !== undefined) counts[i.type]++; });
    Object.keys(counts).forEach(k => {
      const el = document.getElementById(`count-${k.toLowerCase()}`);
      if (el) el.textContent = counts[k];
    });
  }
});
