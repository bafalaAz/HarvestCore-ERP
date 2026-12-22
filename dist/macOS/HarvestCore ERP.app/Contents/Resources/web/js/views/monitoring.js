/* FoodFlow ERP — Screen 10: Live Production Monitoring */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews.monitoring = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;

  let selectedCamLineId = app.viewState.camLineId || st.lines[0].id;
  let trendRange = app.viewState.monTrendRange || "Last 24 Hours";

  const camLine = st.lines.find((l) => l.id === selectedCamLineId) || st.lines[0];
  const avgEff = (st.lines.reduce((s, l) => s + l.efficiency, 0) / st.lines.length).toFixed(1);
  const totalOut = st.orders.reduce((s, o) => s + (o.status === "In Progress" ? o.produced : 0), 0);
  const activeAlerts = st.notifications.filter((n) => n.unread).length;

  const trendLabels =
    trendRange === "Last 24 Hours"
      ? ["12AM", "2AM", "4AM", "6AM", "8AM", "10AM", "12PM", "2PM", "4PM", "6PM", "8PM", "10PM", "12AM"]
      : ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "01:00"];
  const outputVals =
    trendRange === "Last 24 Hours"
      ? [5400, 6800, 8100, 9300, 7400, 9900, 9600, 8400, 9800, 11400, 11200, 10800, 12700]
      : [7900, 8600, 9400, 10100, 10600, 11200, 11800, 12400];
  const targetVals = outputVals.map((_, i) => 9600 + i * 240);

  const nowStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon" style="background:var(--ff-forest-700);color:#FFF;">${ui.icon("pulse")}</div>
          <div>
            <h1 class="page-title">Production Monitoring</h1>
            <p class="page-subtitle">Real-time monitoring of production operations</p>
          </div>
        </div>
        <div class="page-actions">
          <span class="status-badge status-running" style="padding:6px 12px;">
            <span class="live-dot" style="margin-right:2px;"></span> Live
          </span>
          <div class="btn btn-secondary btn-sm tabular-nums" id="mon-clock-pill" style="cursor:default;">Dec 22, 2026 · ${nowStr}</div>
          <button type="button" class="btn-icon" id="mon-refresh-btn" title="Refresh Telemetry">${ui.icon("refresh")}</button>
        </div>
      </div>

      <!-- 4 KPI Cards (Screen 10) -->
      <div class="kpi-grid">
        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("settings")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Overall Efficiency</div>
              <div class="kpi-value tabular-nums" data-count-to="${avgEff}" data-decimals="1" data-suffix="%">${avgEff}%</div>
              <div class="kpi-delta up">↑ +1.2%</div>
            </div>
          </div>
          ${charts.sparkline([91, 92, 92.6, 93.4, 93.8, 94.2, parseFloat(avgEff)], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("inventory")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Total Output</div>
              <div class="kpi-value tabular-nums" data-count-to="${totalOut}" data-suffix=" pcs">${totalOut.toLocaleString()} pcs</div>
              <div class="kpi-delta up">↑ +3.8%</div>
            </div>
          </div>
          ${charts.sparkline([16, 18, 19, 21, 22, 24, 25.4], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("clock")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Running Time</div>
              <div class="kpi-value tabular-nums">7h 20m</div>
              <div class="kpi-delta up">↑ +0.5%</div>
            </div>
          </div>
          ${charts.sparkline([5.2, 5.8, 6.1, 6.5, 6.9, 7.1, 7.3], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="cursor:pointer;" id="mon-alerts-kpi">
          <div class="kpi-top">
            <div class="kpi-icon amber">${ui.icon("raw")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Active Alerts</div>
              <div class="kpi-value tabular-nums" data-count-to="${activeAlerts}">${activeAlerts}</div>
              <div class="kpi-delta down">↓ -1</div>
            </div>
          </div>
          ${charts.sparkline([5, 4, 4, 3, 3, 2, activeAlerts], "#D93025")}
        </div>
      </div>

      <!-- Middle Row: Live Production View (Cameras 1–4) + Production Trend -->
      <div class="grid-1-1">
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("camera")} Live Production View</h2>
            <select class="ff-select" id="mon-cam-select" style="width:auto;height:33px;padding:0 12px;font-size:12.5px;">
              ${st.lines.map((l) => `<option value="${l.id}" ${l.id === camLine.id ? "selected" : ""}>Camera ${l.number} · ${l.type}</option>`).join("")}
            </select>
          </div>
          <div class="camera-stage">
            <img src="${camLine.image}" alt="${camLine.cameraLabel}" />
            <div class="camera-hud-top">
              <span class="camera-hud-pill"><span class="live-dot"></span> ${camLine.cameraLabel}</span>
              <span class="camera-hud-pill tabular-nums">${camLine.speed} pcs/min · ${camLine.temperature}</span>
            </div>
            <div class="camera-hud-bottom">
              <span class="camera-hud-pill" style="background:rgba(30,86,49,0.88);"><span class="live-dot" style="background:#8CF5A9;"></span> Live Feed · ${camLine.status}</span>
              <span class="camera-hud-pill">Crew: ${camLine.workers.join(", ")}</span>
            </div>
          </div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("reports")} Production Trend</h2>
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--ff-text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:#1E5631;"></span>Output</span>
              <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--ff-text-secondary);"><span style="width:8px;height:8px;border-radius:50%;background:#A3B8AC;"></span>Target</span>
              <select class="ff-select" id="mon-trend-select" style="width:auto;height:32px;padding:0 10px;font-size:12px;">
                <option value="Last 24 Hours" ${trendRange === "Last 24 Hours" ? "selected" : ""}>Last 24 Hours</option>
                <option value="Current Shift" ${trendRange === "Current Shift" ? "selected" : ""}>Current Shift</option>
              </select>
            </div>
          </div>
          ${charts.lineTrend({
            labels: trendLabels,
            unit: "pcs",
            height: 215,
            series: [
              { name: "Output", color: "#1E5631", values: outputVals },
              { name: "Target", color: "#A3B8AC", values: targetVals, dashed: true }
            ]
          })}
        </div>
      </div>

      <!-- HACCP Live Thermal & Cold-Chain Compliance Strip -->
      <div class="ff-card stagger-card" style="margin-bottom:18px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">${ui.icon("qc")} HACCP Live Thermal &amp; Cold-Chain Compliance</h2>
            <div style="font-size:12px;color:var(--ff-text-secondary);margin-top:2px;">Real-time Critical Control Point (CCP) temperature safe-zone monitoring across all 4 production lines</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${
              st.haccpSensors.some((s) => s.status === "Alert")
                ? `<button type="button" class="btn btn-sm btn-primary btn-tactile" id="mon-stabilize-haccp">Log Corrective Action &amp; Stabilize</button>`
                : `<button type="button" class="btn btn-sm btn-danger-soft btn-tactile" id="mon-sim-drift">Simulate Temp Drift Alert</button>`
            }
            <button type="button" class="btn btn-sm btn-secondary btn-tactile" id="mon-haccp-pdf">Printable HACCP Report</button>
          </div>
        </div>
        <div class="haccp-grid">
          ${st.haccpSensors.map((s) => charts.thermalGauge(s)).join("")}
        </div>
      </div>

      <!-- Bottom Row: Production Lines Status + Recent Events -->
      <div class="grid-1-1">
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("factory")} Production Lines Status</h2>
            <button type="button" class="card-link" id="mon-all-lines">View All ${ui.icon("arrowRight")}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${st.lines
              .map((l) => {
                const fillCls = l.status === "Running" ? "progress-fill-running" : l.status === "Paused" ? "amber" : "neutral";
                return `
                  <div class="line-status-row" data-mon-line="${l.id}">
                    <img src="${l.image}" alt="${l.name}" class="thumb-img" style="width:46px;height:34px;"/>
                    <div style="width:136px;min-width:110px;">
                      <div style="font-weight:700;font-size:13px;">${l.name}</div>
                      <div style="font-size:11px;color:var(--ff-text-muted);">${l.workers.join(", ")}</div>
                    </div>
                    ${ui.badge(l.status)}
                    <div class="progress-track"><div class="progress-fill ${fillCls}" style="width:${l.status === "Stopped" ? 0 : l.progress}%;"></div></div>
                    <strong class="tabular-nums" style="width:38px;text-align:right;font-size:13px;">${l.status === "Stopped" ? 0 : l.progress}%</strong>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("clock")} Recent Events</h2>
            <button type="button" class="card-link" id="mon-all-events">View All ${ui.icon("arrowRight")}</button>
          </div>
          <div class="timeline-list">
            ${st.recentEvents
              .slice(0, 5)
              .map((ev) => {
                const col = ev.tone === "success" ? "var(--ff-success)" : ev.tone === "warning" ? "var(--ff-warning)" : ev.tone === "danger" ? "var(--ff-danger)" : "var(--ff-info)";
                return `
                  <div class="timeline-item">
                    <span class="timeline-dot" style="background:${col};"></span>
                    <span class="timeline-time tabular-nums">${ev.time}</span>
                    <div style="min-width:0;">
                      <div style="font-weight:700;font-size:13px;">${ev.title}</div>
                      <div style="font-size:12px;color:var(--ff-text-secondary);">${ev.detail}</div>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>
    </div>
  `;

  ui.animateCounters(container);
  ui.attachTooltips(container);

  document.getElementById("mon-alerts-kpi")?.addEventListener("click", () => app.navigate("notifications"));
  document.getElementById("mon-all-lines")?.addEventListener("click", () => app.navigate("production-lines"));
  document.getElementById("mon-all-events")?.addEventListener("click", () => app.navigate("notifications"));

  document.getElementById("mon-cam-select")?.addEventListener("change", (e) => {
    app.viewState.camLineId = e.target.value;
    app.renderView();
  });

  document.getElementById("mon-trend-select")?.addEventListener("change", (e) => {
    app.viewState.monTrendRange = e.target.value;
    app.renderView();
  });

  document.getElementById("mon-refresh-btn")?.addEventListener("click", (e) => {
    const svg = e.currentTarget.querySelector("svg");
    if (svg) svg.classList.add("spin-once");
    window.FoodFlowStore.tickLiveTelemetry();
    ui.toast("Telemetry Synced", "Live sensor stream updated across Lines 1–4.", "info");
    setTimeout(() => app.renderView(), 240);
  });

  container.querySelectorAll("[data-mon-line]").forEach((el) => {
    el.addEventListener("click", () => app.navigate("line-details", { lineId: el.dataset.monLine }));
  });

  document.getElementById("mon-sim-drift")?.addEventListener("click", () => {
    window.FoodFlowStore.simulateHACCPDrift("line-2");
    ui.toast("HACCP Thermal Alert", "Line 2 Dairy Cold-Fill drifted above 4.5°C safe band! Supervisor alerted.", "danger");
    app.renderView();
  });

  document.getElementById("mon-stabilize-haccp")?.addEventListener("click", () => {
    st.haccpSensors.filter((s) => s.status === "Alert").forEach((s) => window.FoodFlowStore.stabilizeHACCP(s.lineId));
    ui.toast("HACCP Stabilized", "Corrective action logged and thermal CCP returned inside safe band.", "success");
    app.renderView();
  });

  document.getElementById("mon-haccp-pdf")?.addEventListener("click", () => ui.openHACCPReportModal());
};
