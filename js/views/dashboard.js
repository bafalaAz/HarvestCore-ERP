/* FoodFlow ERP — Screen 2: Executive Dashboard */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews.dashboard = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const user = window.FoodFlowStore.getUser();
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;
  const firstName = (user?.name || "Operator").split(" ")[0];

  let chartPeriod = app.viewState.dashboardPeriod || "Daily";

  const activeOrdersCount = st.orders.filter((o) => o.status === "In Progress").length;
  const factoryFactor = st.factoryId === "west" ? 0.84 : st.factoryId === "cold" ? 0.68 : 1.0;
  const totalProdKg = Math.round(45250 * factoryFactor);
  const outStockCount = st.rawMaterials.filter((m) => m.available <= 0).length;
  const lowStockCount = st.rawMaterials.filter((m) => m.available > 0 && m.available < m.minStock).length;
  const outStockPct = Math.round((outStockCount / st.rawMaterials.length) * 100);
  const lowStockPct = Math.round((lowStockCount / st.rawMaterials.length) * 100);
  const rawStockPct = Math.max(0, 100 - lowStockPct - outStockPct);
  const approvedQC = st.qcInspections.filter((q) => q.status === "Approved").length;
  const qcRate = (96.5 + (approvedQC / Math.max(1, st.qcInspections.length)) * 2.5).toFixed(1);

  const chartData = window.FOODFLOW_SEED.PRODUCTION_CHARTS[chartPeriod];

  // Role-specific welcome context
  const myOrders = user?.role === "Worker"
    ? st.orders.filter((o) => (o.workers || []).includes(user.name))
    : st.orders;

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div>
          <h1 class="page-title">${ui.t("goodMorning")}, ${firstName}!</h1>
          <p class="page-subtitle">${ui.t("dashboardSub")}</p>
        </div>
        <div class="page-actions">
          <div class="btn btn-secondary" style="cursor:default;">
            ${ui.icon("calendar")}
            <span>Today · Dec 22, 2026</span>
          </div>
          ${
            window.FoodFlowStore.can("canCreateOrder")
              ? `<button class="btn btn-primary btn-tactile" id="dash-new-order-btn">${ui.icon("plus")} <span>New Production Order</span></button>`
              : `<button class="btn btn-soft btn-tactile" id="dash-my-shift-btn">${ui.icon("pulse")} <span>My Line (${user?.assignedLine || "Line 1"})</span></button>`
          }
        </div>
      </div>

      ${
        user?.role === "Worker"
          ? `
        <div class="rbac-banner stagger-card">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="role-pill role-worker">Operator Mode</span>
            <span>Signed in as <strong>${user.name}</strong> · Assigned to <strong>${user.assignedLine}</strong> (${user.shift}) · <strong>${myOrders.length} active shift orders</strong>.</span>
          </div>
          <button class="btn btn-sm btn-primary btn-tactile" id="worker-quick-log-btn">Open My Shift Kiosk</button>
        </div>
      `
          : ""
      }

      <!-- 4 KPI Cards with Animated Counters & Area Sparklines -->
      <div class="kpi-grid">
        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("factory")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Total Production</div>
              <div class="kpi-value tabular-nums" data-count-to="${totalProdKg}" data-suffix=" kg">${totalProdKg.toLocaleString()} kg</div>
              <div class="kpi-delta up">↑ 12% <span style="color:var(--ff-text-muted);font-weight:500;">vs yesterday</span></div>
            </div>
          </div>
          ${charts.sparkline([28, 33, 30, 38, 36, 44, 42, 48], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="cursor:pointer;" data-goto="production-orders">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("bom")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Active Orders</div>
              <div class="kpi-value tabular-nums" data-count-to="${activeOrdersCount}">${activeOrdersCount}</div>
              <div class="kpi-delta up">↑ 1 new order</div>
            </div>
          </div>
          ${charts.sparkline([4, 5, 5, 6, 7, 6, 8, 9], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="cursor:pointer;" data-goto="raw-materials">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("inventory")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Raw Material Stock</div>
              <div class="kpi-value tabular-nums" data-count-to="${rawStockPct}" data-suffix="%">${rawStockPct}%</div>
              <div class="kpi-delta up">↑ 5% <span style="color:var(--ff-text-muted);font-weight:500;">vs last week</span></div>
            </div>
          </div>
          ${charts.sparkline([68, 70, 72, 71, 75, 77, 76, rawStockPct], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="cursor:pointer;" data-goto="quality-control">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("qc")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Quality Pass Rate</div>
              <div class="kpi-value tabular-nums" data-count-to="${qcRate}" data-decimals="1" data-suffix="%">${qcRate}%</div>
              <div class="kpi-delta up">↑ 0.2% <span style="color:var(--ff-text-muted);font-weight:500;">vs last week</span></div>
            </div>
          </div>
          ${charts.sparkline([96.8, 97.1, 97.4, 97.9, 98.0, 98.3, 98.4, 98.5], "#2F8E4E")}
        </div>
      </div>

      <!-- Row 2: Production Overview Bar+Line Chart + Production Status Lines -->
      <div class="grid-2-1">
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("reports")} Production Overview</h2>
            <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:12px;font-size:12px;font-weight:600;color:var(--ff-text-secondary);">
                <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:9px;height:9px;border-radius:50%;background:#8AD4A2;"></span>Production</span>
                <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:9px;height:9px;border-radius:50%;background:#1E5631;"></span>Target</span>
              </div>
              <div class="segmented-control" id="dash-chart-tabs">
                ${["Daily", "Weekly", "Monthly"]
                  .map((p) => `<button type="button" class="segmented-btn ${chartPeriod === p ? "active" : ""}" data-period="${p}">${p}</button>`)
                  .join("")}
              </div>
            </div>
          </div>
          <div id="dash-bar-chart-slot">
            ${charts.barTargetCombo(chartData)}
          </div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("factory")} Production Status</h2>
            <button type="button" class="card-link" data-goto="production-lines">View All ${ui.icon("arrowRight")}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${st.lines
              .map((line) => {
                const fillClass =
                  line.status === "Running"
                    ? "progress-fill-running"
                    : line.status === "Paused" || line.status === "Maintenance"
                    ? "amber"
                    : "neutral";
                return `
                  <div class="line-status-row" data-open-line="${line.id}">
                    <span style="width:9px;height:9px;border-radius:50%;background:${
                      line.status === "Running" ? "var(--ff-success)" : line.status === "Paused" ? "var(--ff-warning)" : "var(--ff-neutral)"
                    };flex-shrink:0;"></span>
                    <div style="width:118px;font-size:13px;font-weight:700;color:var(--ff-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${line.shortName}</div>
                    <div class="progress-track">
                      <div class="progress-fill ${fillClass}" style="width:${line.status === "Stopped" ? 0 : line.progress}%;"></div>
                    </div>
                    ${ui.badge(line.status)}
                  </div>
                `;
              })
              .join("")}
          </div>
          <div style="margin-top:16px;padding-top:14px;border-top:1px solid var(--ff-divider);display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--ff-text-secondary);">
            <span>Supervisor: <strong style="color:var(--ff-text-primary);">Mary Luong</strong></span>
            <span>Leader: <strong style="color:var(--ff-text-primary);">Millagros Correa</strong></span>
          </div>
        </div>
      </div>

      <!-- Row 3: Recent Alerts + Inventory Summary -->
      <div class="grid-1-1">
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("bell")} Recent Alerts</h2>
            <button type="button" class="card-link" data-goto="notifications">View All ${ui.icon("arrowRight")}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;">
            ${st.notifications
              .slice(0, 3)
              .map((n) => {
                const bg =
                  n.type === "warning"
                    ? "var(--ff-warning-bg)"
                    : n.type === "danger"
                    ? "var(--ff-danger-bg)"
                    : n.type === "info"
                    ? "var(--ff-info-bg)"
                    : "var(--ff-success-bg)";
                const col =
                  n.type === "warning"
                    ? "var(--ff-warning)"
                    : n.type === "danger"
                    ? "var(--ff-danger)"
                    : n.type === "info"
                    ? "var(--ff-info)"
                    : "var(--ff-success)";
                return `
                  <div class="alert-row" data-open-notif="${n.id}">
                    <div style="display:flex;align-items:flex-start;gap:12px;min-width:0;">
                      <div class="alert-icon-circle" style="background:${bg};color:${col};">
                        ${n.type === "success" ? ui.icon("check") : ui.icon("raw")}
                      </div>
                      <div style="min-width:0;">
                        <div style="font-weight:700;font-size:13.5px;color:var(--ff-text-primary);">${n.title}</div>
                        <div style="font-size:12.5px;color:var(--ff-text-secondary);margin-top:2px;">${n.summary}</div>
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;font-size:11.5px;color:var(--ff-text-muted);font-weight:600;">
                      <span>${n.timeAgo}</span>
                      ${n.unread ? `<span style="width:7px;height:7px;border-radius:50%;background:${col};"></span>` : ""}
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("inventory")} Inventory Summary</h2>
            <button type="button" class="card-link" data-goto="inventory">View Details ${ui.icon("arrowRight")}</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:20px;flex:1;min-width:240px;">
              ${charts.donut({
                centerValue: `${rawStockPct}%`,
                centerLabel: "In Stock",
                size: 132,
                segments: [
                  { label: "In Stock", value: rawStockPct, color: "#1E5631" },
                  { label: "Low Stock", value: lowStockPct, color: "#8AD4A2" },
                  { label: "Out of Stock", value: outStockPct, color: "#D5E2DA" }
                ]
              })}
              <div style="display:flex;flex-direction:column;gap:10px;flex:1;">
                <div style="display:flex;justify-content:space-between;font-size:13px;">
                  <span style="display:inline-flex;align-items:center;gap:7px;color:var(--ff-text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:#1E5631;"></span>In Stock</span>
                  <strong class="tabular-nums">${rawStockPct}%</strong>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:13px;">
                  <span style="display:inline-flex;align-items:center;gap:7px;color:var(--ff-text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:#8AD4A2;"></span>Low Stock</span>
                  <strong class="tabular-nums">${lowStockPct}%</strong>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:13px;">
                  <span style="display:inline-flex;align-items:center;gap:7px;color:var(--ff-text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:#D5E2DA;"></span>Out of Stock</span>
                  <strong class="tabular-nums">${outStockPct}%</strong>
                </div>
              </div>
            </div>
            <img src="assets/images/line-beverage.jpg" alt="Bottling line preview" style="width:178px;height:118px;border-radius:13px;object-fit:cover;border:1px solid var(--ff-border);cursor:pointer;" data-goto="monitoring"/>
          </div>
        </div>
      </div>
    </div>
  `;

  ui.animateCounters(container);
  ui.attachTooltips(container);

  container.querySelectorAll("[data-goto]").forEach((el) => {
    el.addEventListener("click", () => app.navigate(el.dataset.goto));
  });

  container.querySelectorAll("[data-open-line]").forEach((el) => {
    el.addEventListener("click", () => app.navigate("line-details", { lineId: el.dataset.openLine }));
  });

  container.querySelectorAll("[data-open-notif]").forEach((el) => {
    el.addEventListener("click", () => app.navigate("notifications", { selectedNotifId: el.dataset.openNotif }));
  });

  document.getElementById("dash-new-order-btn")?.addEventListener("click", () => app.navigate("create-order"));
  document.getElementById("dash-my-shift-btn")?.addEventListener("click", () => app.navigate("production-lines"));
  document.getElementById("worker-quick-log-btn")?.addEventListener("click", () => app.navigate("my-shift"));

  container.querySelectorAll("#dash-chart-tabs [data-period]").forEach((btn) => {
    btn.addEventListener("click", () => {
      chartPeriod = btn.dataset.period;
      app.viewState.dashboardPeriod = chartPeriod;
      container.querySelectorAll("#dash-chart-tabs .segmented-btn").forEach((b) => b.classList.toggle("active", b === btn));
      const slot = document.getElementById("dash-bar-chart-slot");
      slot.innerHTML = charts.barTargetCombo(window.FOODFLOW_SEED.PRODUCTION_CHARTS[chartPeriod]);
      ui.attachTooltips(slot);
    });
  });
};
