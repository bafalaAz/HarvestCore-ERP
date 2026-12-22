/* FoodFlow ERP — Screen 4: Production Management (Production Overview) */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews["production-overview"] = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;
  const canCreate = window.FoodFlowStore.can("canCreateOrder");

  let filter = app.viewState.pmFilter || "All";
  let query = app.viewState.pmQuery || "";
  let page = app.viewState.pmPage || 1;
  const pageSize = 6;

  const counts = {
    All: st.orders.length,
    "In Progress": st.orders.filter((o) => o.status === "In Progress").length,
    Pending: st.orders.filter((o) => o.status === "Pending" || o.status === "Planned").length,
    Completed: st.orders.filter((o) => o.status === "Completed").length,
    Cancelled: st.orders.filter((o) => o.status === "Cancelled").length
  };

  const filtered = st.orders.filter((o) => {
    if (filter === "Pending") {
      if (o.status !== "Pending" && o.status !== "Planned") return false;
    } else if (filter !== "All" && o.status !== filter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return o.id.toLowerCase().includes(q) || o.product.toLowerCase().includes(q);
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (page > totalPages) page = 1;
  const slice = filtered.slice((page - 1) * pageSize, page * pageSize);

  const avgEff = (st.lines.reduce((a, b) => a + b.efficiency, 0) / st.lines.length).toFixed(1);
  const runningPct = Math.round((st.lines.filter((l) => l.status === "Running").length / st.lines.length) * 100);
  const oee = window.FoodFlowStore.computeOEE();

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("factory")}</div>
          <div>
            <h1 class="page-title">Production Management</h1>
            <p class="page-subtitle">Monitor and manage your production operations</p>
          </div>
        </div>
        <div class="page-actions">
          ${
            canCreate
              ? `<button type="button" class="btn btn-primary btn-tactile" id="pm-new-order-btn">${ui.icon("plus")} New Production Order</button>`
              : `<span class="role-pill role-worker">View &amp; Log Mode</span>`
          }
        </div>
      </div>

      <!-- 4 KPI Cards (Screen 4) -->
      <div class="kpi-grid">
        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("reports")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Today's Production</div>
              <div class="kpi-value tabular-nums" data-count-to="24500" data-suffix=" kg">24,500 kg</div>
              <div class="kpi-delta up">↑ 8% <span style="color:var(--ff-text-muted);font-weight:500;">vs yesterday</span></div>
            </div>
          </div>
          ${charts.sparkline([18, 20, 19, 22, 23, 25, 24.5], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("bom")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Active Orders</div>
              <div class="kpi-value tabular-nums" data-count-to="${counts["In Progress"]}">${counts["In Progress"]}</div>
              <div class="kpi-delta up">↑ 1 new order</div>
            </div>
          </div>
          ${charts.sparkline([4, 5, 6, 5, 7, 8, counts["In Progress"]], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("check")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Completed Today</div>
              <div class="kpi-value tabular-nums" data-count-to="${counts.Completed}">${counts.Completed}</div>
              <div class="kpi-delta up">↑ 20% <span style="color:var(--ff-text-muted);font-weight:500;">vs yesterday</span></div>
            </div>
          </div>
          ${charts.sparkline([2, 3, 3, 4, 5, 5, counts.Completed], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("settings")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Production Efficiency</div>
              <div class="kpi-value tabular-nums" data-count-to="${avgEff}" data-decimals="1" data-suffix="%">${avgEff}%</div>
              <div class="kpi-delta up">↑ 0.5% <span style="color:var(--ff-text-muted);font-weight:500;">vs last week</span></div>
            </div>
          </div>
          ${charts.sparkline([91, 92, 93, 92.8, 94.1, 94.8, parseFloat(avgEff)], "#2F8E4E")}
        </div>
      </div>

      <!-- Main Table + Right Status/Quick Actions Panel -->
      <div class="grid-split-detail">
        <div class="ff-card stagger-card">
          <div class="filter-pills-bar" style="margin-bottom:12px;">
            <div class="filter-pills">
              ${[
                ["All", `All Orders (${counts.All})`],
                ["In Progress", `In Progress (${counts["In Progress"]})`],
                ["Pending", `Pending (${counts.Pending})`],
                ["Completed", `Completed (${counts.Completed})`],
                ["Cancelled", `Cancelled (${counts.Cancelled})`]
              ]
                .map(([k, lbl]) => `<button type="button" class="filter-pill ${filter === k ? "active" : ""}" data-pm-filter="${k}">${lbl}</button>`)
                .join("")}
            </div>
            <div style="position:relative;width:190px;">
              <input class="ff-input" id="pm-search-input" value="${query}" placeholder="Search orders..." style="height:34px;padding-left:32px;font-size:12.5px;"/>
              <span style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--ff-text-muted);">${ui.icon("search")}</span>
            </div>
          </div>

          <div class="table-wrap">
            <table class="ff-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Order Number</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${slice
                  .map((o, idx) => {
                    const pct = Math.min(100, Math.round((o.produced / Math.max(1, o.qty)) * 100));
                    const fillCls = o.status === "Completed" ? "" : o.status === "In Progress" ? "progress-fill-running" : "amber";
                    return `
                      <tr data-pm-row="${o.id}">
                        <td class="tabular-nums" style="color:var(--ff-text-muted);">${(page - 1) * pageSize + idx + 1}</td>
                        <td><strong class="tabular-nums">${o.id}</strong></td>
                        <td>${o.product}</td>
                        <td class="tabular-nums">${o.qty.toLocaleString()} ${o.unit}</td>
                        <td style="min-width:128px;">
                          <div style="display:flex;align-items:center;gap:8px;">
                            <div class="progress-track"><div class="progress-fill ${fillCls}" style="width:${pct}%;"></div></div>
                            <span class="tabular-nums" style="font-size:12px;font-weight:700;width:34px;">${pct}%</span>
                          </div>
                        </td>
                        <td>${ui.badge(o.status)}</td>
                        <td style="white-space:nowrap;color:var(--ff-text-secondary);">${o.startDate}</td>
                        <td>
                          <button type="button" class="btn btn-sm btn-secondary btn-tactile" data-view-order="${o.id}">View</button>
                        </td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>

          <div class="table-footer">
            <span>Showing ${filtered.length ? (page - 1) * pageSize + 1 : 0}–${Math.min(page * pageSize, filtered.length)} of ${filtered.length} orders</span>
            <div class="pagination">
              <button type="button" class="page-btn" id="pm-prev" ${page <= 1 ? "disabled" : ""}>‹</button>
              ${Array.from({ length: totalPages }, (_, i) => `<button type="button" class="page-btn ${page === i + 1 ? "active" : ""}" data-pm-page="${i + 1}">${i + 1}</button>`).join("")}
              <button type="button" class="page-btn" id="pm-next" ${page >= totalPages ? "disabled" : ""}>›</button>
            </div>
          </div>
        </div>

        <!-- Right Panel: Production Status Donut + Quick Actions -->
        <div style="display:flex;flex-direction:column;gap:16px;">
          <div class="ff-card stagger-card">
            <div class="card-header"><h2 class="card-title">Production Status</h2></div>
            <div style="display:flex;flex-direction:column;align-items:center;gap:16px;">
              ${charts.donut({
                centerValue: `${runningPct}%`,
                centerLabel: "On Track",
                size: 146,
                strokeWidth: 16,
                segments: [
                  { label: "Running", value: runningPct, color: "#1E5631" },
                  { label: "Pending", value: Math.max(10, 100 - runningPct - 10), color: "#E59500" },
                  { label: "Maintenance", value: 10, color: "#D97706" }
                ]
              })}
              <div style="width:100%;display:flex;flex-direction:column;gap:9px;">
                <div style="display:flex;justify-content:space-between;font-size:13px;">
                  <span style="display:inline-flex;align-items:center;gap:8px;color:var(--ff-text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:#1E5631;"></span>Running</span>
                  <strong class="tabular-nums">${runningPct}%</strong>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:13px;">
                  <span style="display:inline-flex;align-items:center;gap:8px;color:var(--ff-text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:#E59500;"></span>Pending</span>
                  <strong class="tabular-nums">${Math.max(10, 100 - runningPct - 10)}%</strong>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:13px;">
                  <span style="display:inline-flex;align-items:center;gap:8px;color:var(--ff-text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:#D97706;"></span>Maintenance</span>
                  <strong class="tabular-nums">10%</strong>
                </div>
              </div>
            </div>
          </div>

          <div class="ff-card stagger-card">
            <div class="card-header"><h2 class="card-title">Quick Actions</h2></div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="quick-action-btn" data-qa="production-planning">${ui.icon("calendar")} View Production Plan</button>
              <button type="button" class="quick-action-btn" data-qa="production-lines">${ui.icon("factory")} Manage Production Lines</button>
              <button type="button" class="quick-action-btn" data-qa="shift-handover">${ui.icon("bom")} Digital Shift Handover</button>
              <button type="button" class="quick-action-btn" data-qa="monitoring">${ui.icon("pulse")} Live Production Monitoring</button>
              <button type="button" class="quick-action-btn" data-qa="reports">${ui.icon("reports")} Production Reports</button>
            </div>
          </div>
        </div>
      </div>

      <!-- True OEE Breakdown + Downtime Root-Cause Pareto -->
      <div class="grid-1-1" style="margin-top:18px;">
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("reports")} True OEE Breakdown (A × P × Q)</h2>
            <span class="status-badge status-running">Plant OEE: ${oee.oee}%</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:10px 0 14px;">
            ${charts.radialRing(Math.round(oee.availability), `Availability (${oee.availability}%)`, "#1E5631")}
            ${charts.radialRing(Math.round(oee.performance), `Performance (${oee.performance}%)`, "#2F8E4E")}
            ${charts.radialRing(Math.round(oee.quality), `Quality (${oee.quality}%)`, "#2B7DE9")}
          </div>
          <div class="callout-success">
            <div style="font-size:12.5px;">
              <strong>World-Class OEE Benchmark (&ge; 85%)</strong> — Recorded <strong>${oee.totalDowntimeMins} min</strong> total downtime across ${st.downtimeLogs.length} logged events.
            </div>
          </div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("raw")} Downtime Root-Cause Pareto</h2>
            <span style="font-size:12px;color:var(--ff-text-muted);font-weight:700;">Total: ${oee.totalDowntimeMins} min lost</span>
          </div>
          ${charts.paretoBars(st.downtimeLogs)}
        </div>
      </div>
    </div>
  `;

  ui.animateCounters(container);
  ui.attachTooltips(container);

  document.getElementById("pm-new-order-btn")?.addEventListener("click", () => app.navigate("create-order"));
  container.querySelectorAll("[data-qa]").forEach((b) => b.addEventListener("click", () => app.navigate(b.dataset.qa)));
  container.querySelectorAll("[data-pm-filter]").forEach((b) => {
    b.addEventListener("click", () => {
      app.viewState.pmFilter = b.dataset.pmFilter;
      app.viewState.pmPage = 1;
      app.renderView();
    });
  });
  document.getElementById("pm-search-input")?.addEventListener("input", (e) => {
    app.viewState.pmQuery = e.target.value;
    app.viewState.pmPage = 1;
    app.renderView();
  });
  container.querySelectorAll("[data-view-order]").forEach((b) => {
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      app.navigate("production-orders", { selectedOrderId: b.dataset.viewOrder });
    });
  });
  container.querySelectorAll("[data-pm-row]").forEach((row) => {
    row.addEventListener("click", () => app.navigate("production-orders", { selectedOrderId: row.dataset.pmRow }));
  });
  container.querySelectorAll("[data-pm-page]").forEach((b) => {
    b.addEventListener("click", () => {
      app.viewState.pmPage = Number(b.dataset.pmPage);
      app.renderView();
    });
  });
  document.getElementById("pm-prev")?.addEventListener("click", () => {
    app.viewState.pmPage = Math.max(1, page - 1);
    app.renderView();
  });
  document.getElementById("pm-next")?.addEventListener("click", () => {
    app.viewState.pmPage = Math.min(totalPages, page + 1);
    app.renderView();
  });
};
