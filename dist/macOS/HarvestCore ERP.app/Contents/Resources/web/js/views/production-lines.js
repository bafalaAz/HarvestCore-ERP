/* FoodFlow ERP — Screen 8: Production Lines Management */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews["production-lines"] = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const canControl = window.FoodFlowStore.can("canControlLines");

  let filter = app.viewState.linesFilter || "All";
  let query = app.viewState.linesQuery || "";
  let selectedId = app.viewState.selectedLineId || st.lines[0]?.id;

  const runningCount = st.lines.filter((l) => l.status === "Running").length;
  const pausedCount = st.lines.filter((l) => l.status === "Paused").length;
  const stoppedCount = st.lines.filter((l) => l.status === "Stopped").length;
  const maintCount = st.lines.filter((l) => l.status === "Maintenance").length;

  const filtered = st.lines.filter((l) => {
    if (filter !== "All" && l.status !== filter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return l.name.toLowerCase().includes(q) || l.currentProduct.toLowerCase().includes(q);
    }
    return true;
  });

  const selected = filtered.find((l) => l.id === selectedId) || filtered[0] || st.lines[0];
  if (selected) app.viewState.selectedLineId = selected.id;

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("factory")}</div>
          <div>
            <h1 class="page-title">Production Lines Management</h1>
            <p class="page-subtitle">Monitor and manage all production lines</p>
          </div>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-primary btn-tactile" id="lines-settings-btn">${ui.icon("settings")} Line Settings</button>
        </div>
      </div>

      <!-- 4 KPI Cards (Screen 8) -->
      <div class="kpi-grid">
        <div class="kpi-card ff-card-hover stagger-card" style="min-height:92px;">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("factory")}</div>
            <div class="kpi-meta">
              <div class="kpi-value tabular-nums" data-count-to="${st.lines.length}">${st.lines.length}</div>
              <div class="kpi-label">Total Lines</div>
            </div>
          </div>
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="min-height:92px;">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("play")}</div>
            <div class="kpi-meta">
              <div class="kpi-value tabular-nums" data-count-to="${runningCount}">${runningCount}</div>
              <div class="kpi-label">Running</div>
            </div>
          </div>
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="min-height:92px;">
          <div class="kpi-top">
            <div class="kpi-icon amber">${ui.icon("pause")}</div>
            <div class="kpi-meta">
              <div class="kpi-value tabular-nums" data-count-to="${pausedCount}">${pausedCount}</div>
              <div class="kpi-label">Paused</div>
            </div>
          </div>
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="min-height:92px;">
          <div class="kpi-top">
            <div class="kpi-icon red">${ui.icon("raw")}</div>
            <div class="kpi-meta">
              <div class="kpi-value tabular-nums" data-count-to="${stoppedCount}">${stoppedCount}</div>
              <div class="kpi-label">Stopped</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Filter Tabs + Search + Table + Right Preview Card -->
      <div class="grid-split-detail">
        <div class="ff-card stagger-card">
          <div class="filter-pills-bar" style="margin-bottom:12px;">
            <div class="filter-pills">
              ${[
                ["All", `All Lines (${st.lines.length})`],
                ["Running", `Running (${runningCount})`],
                ["Paused", `Paused (${pausedCount})`],
                ["Maintenance", `Maintenance (${maintCount})`]
              ]
                .map(([k, lbl]) => `<button type="button" class="filter-pill ${filter === k ? "active" : ""}" data-line-filter="${k}">${lbl}</button>`)
                .join("")}
            </div>
            <div style="position:relative;width:190px;">
              <input class="ff-input" id="lines-search-input" value="${query}" placeholder="Search lines..." style="height:34px;padding-left:32px;font-size:12.5px;"/>
              <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--ff-text-muted);">${ui.icon("search")}</span>
            </div>
          </div>

          <div class="table-wrap">
            <table class="ff-table">
              <thead>
                <tr>
                  <th>Line</th>
                  <th>Status</th>
                  <th>Current Product</th>
                  <th>Progress</th>
                  <th>Speed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${filtered
                  .map((l) => {
                    const fillCls = l.status === "Running" ? "progress-fill-running" : l.status === "Paused" ? "amber" : "neutral";
                    return `
                      <tr class="${selected && selected.id === l.id ? "selected-row" : ""}" data-select-line="${l.id}">
                        <td>
                          <div style="display:flex;align-items:center;gap:11px;">
                            <img src="${l.image}" alt="${l.name}" class="thumb-img"/>
                            <div>
                              <div style="font-weight:800;font-size:13.5px;">Line ${l.number}</div>
                              <div style="font-size:12px;color:var(--ff-text-muted);">${l.type}</div>
                            </div>
                          </div>
                        </td>
                        <td>${ui.badge(l.status)}</td>
                        <td style="font-weight:600;">${l.currentProduct}</td>
                        <td style="min-width:120px;">
                          <div style="font-size:12px;font-weight:700;margin-bottom:4px;" class="tabular-nums">${l.progress}%</div>
                          <div class="progress-track"><div class="progress-fill ${fillCls}" style="width:${l.progress}%;"></div></div>
                        </td>
                        <td class="tabular-nums" style="font-weight:700;white-space:nowrap;">${l.speed} pcs/min</td>
                        <td>
                          <div style="display:flex;gap:6px;">
                            <button type="button" class="btn-icon" data-open-details="${l.id}" title="View Line Details">${ui.icon("eye")}</button>
                            ${
                              canControl
                                ? `<button type="button" class="btn-icon" data-toggle-line="${l.id}" title="${l.status === "Running" ? "Pause Line" : "Resume Line"}">${l.status === "Running" ? ui.icon("pause") : ui.icon("play")}</button>`
                                : ""
                            }
                          </div>
                        </td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>

          <div class="table-footer">
            <span>Showing 1–${filtered.length} of ${st.lines.length} lines</span>
            <div class="pagination"><button type="button" class="page-btn active">1</button></div>
          </div>
        </div>

        <!-- Right Line Preview Card (Screen 8) -->
        ${
          selected
            ? `
          <div class="ff-card slide-panel-animate">
            <img src="${selected.image}" alt="${selected.name}" class="detail-photo" style="height:158px;margin-bottom:14px;"/>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">
              <div>
                <h2 style="margin:0;font-size:17px;font-weight:800;">${selected.name}</h2>
                <div style="font-size:12px;color:var(--ff-text-muted);margin-top:2px;">${selected.subtitle}</div>
              </div>
              ${ui.badge(selected.status)}
            </div>

            <div class="kv-row"><span>Current Product</span><strong>${selected.currentProduct}</strong></div>
            <div style="padding:8px 0;border-bottom:1px solid var(--ff-divider);">
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
                <span style="color:var(--ff-text-secondary);">Progress</span>
                <strong class="tabular-nums">${selected.progress}%</strong>
              </div>
              <div class="progress-track"><div class="progress-fill ${selected.status === "Running" ? "progress-fill-running" : "amber"}" style="width:${selected.progress}%;"></div></div>
            </div>
            <div class="kv-row"><span>Speed</span><strong class="tabular-nums">${selected.speed} pcs/min</strong></div>
            <div class="kv-row"><span>Shift</span><strong>${selected.shift}</strong></div>
            <div class="kv-row"><span>Supervisor</span><strong>${selected.supervisor}</strong></div>
            <div class="kv-row"><span>Operators</span><strong>${selected.workers.join(", ")}</strong></div>

            <div style="display:flex;gap:8px;margin-top:16px;">
              <button type="button" class="btn btn-secondary btn-tactile" style="flex:1;" id="line-card-details-btn">
                ${ui.icon("reports")} View Details
              </button>
              ${
                canControl
                  ? `<button type="button" class="btn btn-primary btn-tactile" id="line-card-toggle-btn">${selected.status === "Running" ? "Pause" : "Resume"}</button>`
                  : ""
              }
            </div>
          </div>
        `
            : ""
        }
      </div>
    </div>
  `;

  ui.animateCounters(container);

  container.querySelectorAll("[data-line-filter]").forEach((b) => {
    b.addEventListener("click", () => {
      app.viewState.linesFilter = b.dataset.lineFilter;
      app.renderView();
    });
  });

  document.getElementById("lines-search-input")?.addEventListener("input", (e) => {
    app.viewState.linesQuery = e.target.value;
    app.renderView();
  });

  container.querySelectorAll("[data-select-line]").forEach((row) => {
    row.addEventListener("click", () => {
      app.viewState.selectedLineId = row.dataset.selectLine;
      app.renderView();
    });
  });

  container.querySelectorAll("[data-open-details]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      app.navigate("line-details", { lineId: btn.dataset.openDetails });
    });
  });

  container.querySelectorAll("[data-toggle-line]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const l = st.lines.find((x) => x.id === btn.dataset.toggleLine);
      if (!l) return;
      if (l.status === "Running") {
        ui.openDowntimeModal(l, () => app.renderView());
      } else {
        window.FoodFlowStore.updateLineStatus(l.id, "Running", "Resumed production");
        ui.toast(`${l.name} Running`, `Line resumed at ${l.speed} pcs/min.`, "success");
        app.renderView();
      }
    });
  });

  document.getElementById("line-card-details-btn")?.addEventListener("click", () => {
    if (selected) app.navigate("line-details", { lineId: selected.id });
  });

  document.getElementById("line-card-toggle-btn")?.addEventListener("click", () => {
    if (!selected) return;
    if (selected.status === "Running") {
      ui.openDowntimeModal(selected, () => app.renderView());
    } else {
      window.FoodFlowStore.updateLineStatus(selected.id, "Running", "Resumed via Line Management panel");
      ui.toast(`${selected.name} Running`, "Line resumed production.", "success");
      app.renderView();
    }
  });

  document.getElementById("lines-settings-btn")?.addEventListener("click", () => {
    if (!selected) return;
    ui.openModal({
      title: `Line Speed & Capacity Settings — ${selected.name}`,
      body: `
        <div class="field-group" style="margin-bottom:14px;">
          <label class="field-label">Target Operating Speed (pcs/min · Max ${selected.capacity})</label>
          <input type="range" id="ls-speed-range" min="0" max="${selected.capacity}" value="${selected.speed}" style="width:100%;accent-color:var(--ff-forest-700);"/>
          <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;margin-top:4px;">
            <span>0 pcs/min</span>
            <span id="ls-speed-val" style="color:var(--ff-forest-700);">${selected.speed} pcs/min</span>
            <span>${selected.capacity} pcs/min</span>
          </div>
        </div>
        <p style="margin:0;font-size:12.5px;color:var(--ff-text-secondary);">Supervisor: <strong>${selected.supervisor}</strong> · Leader: <strong>${selected.leader}</strong></p>
      `,
      confirmLabel: "Apply Speed",
      onConfirm: () => {
        if (!canControl) {
          ui.toast("Access Restricted", "Only Leader, Supervisor, or Manager can modify line speeds.", "warning");
          return true;
        }
        const spd = Number(document.getElementById("ls-speed-range").value);
        window.FoodFlowStore.setLineSpeed(selected.id, spd);
        ui.toast("Line Calibrated", `${selected.name} set to ${spd} pcs/min.`, "success");
        app.renderView();
        return true;
      }
    });
    document.getElementById("ls-speed-range")?.addEventListener("input", (e) => {
      document.getElementById("ls-speed-val").textContent = `${e.target.value} pcs/min`;
    });
  });
};
