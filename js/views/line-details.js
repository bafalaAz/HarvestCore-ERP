/* FoodFlow ERP — Screen 9: Production Line Details */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews["line-details"] = function (container, app, params = {}) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;
  const canControl = window.FoodFlowStore.can("canControlLines");

  const lineId = params.lineId || app.viewState.detailLineId || st.lines[0].id;
  app.viewState.detailLineId = lineId;
  const line = st.lines.find((l) => l.id === lineId) || st.lines[0];

  let windowRange = app.viewState.linePerfRange || "1h";
  const seriesValues = line.perfSeries[windowRange] || line.perfSeries["1h"];
  const rangeLabels =
    windowRange === "1h"
      ? ["10:00", "10:07", "10:15", "10:22", "10:30", "10:35", "10:40", "10:45", "10:52", "11:00"]
      : windowRange === "8h"
      ? ["06:00", "06:50", "07:40", "08:30", "09:20", "10:10", "11:00", "11:50", "12:40", "01:30"]
      : ["12AM", "3AM", "6AM", "9AM", "12PM", "3PM", "6PM", "9PM", "11PM", "Now"];

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <button type="button" class="btn-icon" id="ld-back-icon" aria-label="Back">${ui.icon("arrowLeft")}</button>
          <div>
            <h1 class="page-title">Production Line Details</h1>
            <p class="page-subtitle">${line.name} · ${line.subtitle}</p>
          </div>
        </div>
        <div class="page-actions">
          ${
            canControl
              ? `
            <button type="button" class="btn ${line.status === "Running" ? "btn-secondary" : "btn-primary"} btn-tactile" id="ld-toggle-status">
              ${line.status === "Running" ? ui.icon("pause") + " Pause Line" : ui.icon("play") + " Resume Line"}
            </button>
          `
              : ""
          }
          <button type="button" class="btn btn-secondary btn-tactile" id="ld-back-btn">${ui.icon("arrowLeft")} Back to Production Lines</button>
        </div>
      </div>

      <!-- Top Line Banner Card (Screen 9) -->
      <div class="ff-card stagger-card" style="margin-bottom:18px;">
        <div style="display:grid;grid-template-columns:190px 1.2fr repeat(3,1fr);gap:18px;align-items:center;" class="ld-hero-grid">
          <img src="${line.image}" alt="${line.name}" style="width:100%;height:110px;border-radius:12px;object-fit:cover;border:1px solid var(--ff-border);"/>
          <div>
            <div style="margin-bottom:6px;">${ui.badge(line.status)}</div>
            <h2 style="margin:0;font-size:20px;font-weight:800;">${line.name}</h2>
            <div style="font-size:13px;color:var(--ff-text-secondary);margin-top:3px;">${line.subtitle}</div>
          </div>
          <div style="text-align:center;border-left:1px solid var(--ff-divider);padding-left:12px;">
            <div class="kpi-icon" style="margin:0 auto 8px;">${ui.icon("pulse")}</div>
            <div class="tabular-nums" style="font-size:20px;font-weight:800;" id="ld-live-speed">${line.speed} <span style="font-size:12px;font-weight:600;color:var(--ff-text-muted);">pcs/min</span></div>
            <div style="font-size:12px;color:var(--ff-text-secondary);">Current Speed</div>
          </div>
          <div style="text-align:center;border-left:1px solid var(--ff-divider);padding-left:12px;">
            <div class="kpi-icon" style="margin:0 auto 8px;">${ui.icon("reports")}</div>
            <div class="tabular-nums" style="font-size:20px;font-weight:800;" id="ld-live-eff">${line.efficiency}%</div>
            <div style="font-size:12px;color:var(--ff-text-secondary);">Efficiency</div>
          </div>
          <div style="text-align:center;border-left:1px solid var(--ff-divider);padding-left:12px;">
            <div class="kpi-icon" style="margin:0 auto 8px;">${ui.icon("clock")}</div>
            <div class="tabular-nums" style="font-size:20px;font-weight:800;">${line.runningTime}</div>
            <div style="font-size:12px;color:var(--ff-text-secondary);">Running Time</div>
          </div>
        </div>
      </div>

      <!-- Middle Row: Real-Time Performance + Production Status Donut + Current Product -->
      <div class="grid-3" style="grid-template-columns:1.45fr 1fr 0.85fr;">
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("reports")} Real-Time Performance</h2>
            <div class="segmented-control" id="ld-range-tabs">
              ${["1h", "8h", "24h"].map((r) => `<button type="button" class="segmented-btn ${windowRange === r ? "active" : ""}" data-range="${r}">${r}</button>`).join("")}
            </div>
          </div>
          <div id="ld-perf-chart">
            ${charts.lineTrend({
              labels: rangeLabels,
              unit: "pcs/min",
              height: 175,
              maxOverride: line.capacity + 20,
              series: [{ name: line.shortName, color: "#1E5631", values: seriesValues }]
            })}
          </div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header"><h2 class="card-title">Production Status</h2></div>
          <div style="display:flex;align-items:center;justify-content:center;gap:20px;padding-top:8px;">
            ${charts.donut({
              centerValue: `${line.statusSplit.running}%`,
              centerLabel: "On Track",
              size: 132,
              strokeWidth: 14,
              segments: [
                { label: "Running", value: line.statusSplit.running, color: "#1E5631" },
                { label: "Idle", value: line.statusSplit.idle, color: "#E59500" },
                { label: "Stopped", value: line.statusSplit.stopped, color: "#D93025" }
              ]
            })}
            <div style="display:flex;flex-direction:column;gap:10px;min-width:110px;">
              <div style="display:flex;justify-content:space-between;font-size:12.5px;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:8px;height:8px;border-radius:50%;background:#1E5631;"></span>Running</span>
                <strong>${line.statusSplit.running}%</strong>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:12.5px;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:8px;height:8px;border-radius:50%;background:#E59500;"></span>Idle</span>
                <strong>${line.statusSplit.idle}%</strong>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:12.5px;">
                <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:8px;height:8px;border-radius:50%;background:#D93025;"></span>Stopped</span>
                <strong>${line.statusSplit.stopped}%</strong>
              </div>
            </div>
          </div>
        </div>

        <div class="ff-card stagger-card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div class="card-header"><h2 class="card-title">${ui.icon("inventory")} Current Product</h2></div>
            <div style="display:flex;align-items:center;gap:12px;margin:10px 0 16px;">
              <img src="${line.image}" alt="${line.currentProduct}" style="width:54px;height:54px;border-radius:11px;object-fit:cover;border:1px solid var(--ff-border);"/>
              <div>
                <div style="font-weight:800;font-size:15px;">${line.currentProduct}</div>
                <div style="font-size:12px;color:var(--ff-text-muted);">Order ${line.currentOrderId}</div>
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-soft btn-tactile" id="ld-view-product-btn" style="width:100%;">
            View Product Details ${ui.icon("arrowRight")}
          </button>
        </div>
      </div>

      <!-- Bottom Row: Line Information + Recent Activity + Maintenance -->
      <div class="grid-3">
        <div class="ff-card stagger-card">
          <div class="card-header"><h2 class="card-title">${ui.icon("settings")} Line Information</h2></div>
          <div class="kv-row"><span>Line Number</span><strong>${line.number}</strong></div>
          <div class="kv-row"><span>Product Type</span><strong>${line.type}</strong></div>
          <div class="kv-row"><span>Capacity</span><strong class="tabular-nums">${line.capacity} pcs/min</strong></div>
          <div class="kv-row"><span>Current Shift</span><strong>${line.shift}</strong></div>
          <div class="kv-row"><span>Supervisor</span><strong>${line.supervisor}</strong></div>
          <div class="kv-row"><span>Shift Leader</span><strong>${line.leader}</strong></div>
          <div class="kv-row"><span>Assigned Workers</span><strong>${line.workers.join(", ")}</strong></div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("clock")} Recent Activity</h2>
            <button type="button" class="card-link" id="ld-all-activity">View All ${ui.icon("arrowRight")}</button>
          </div>
          <div class="timeline-list">
            ${line.recentActivity
              .slice(0, 4)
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

        <div class="ff-card stagger-card" style="display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div class="card-header"><h2 class="card-title">${ui.icon("wrench")} Maintenance</h2></div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;">
              <div>
                <div style="font-size:12px;color:var(--ff-text-secondary);font-weight:600;">Next Maintenance</div>
                <div style="font-size:17px;font-weight:800;margin:4px 0;">${line.nextMaintenance}</div>
                <div style="font-size:12.5px;color:var(--ff-forest-700);font-weight:700;">${line.maintenanceCountdown}</div>
                <div style="font-size:11.5px;color:var(--ff-text-muted);margin-top:6px;">Temp: ${line.temperature} · Pressure: ${line.pressure}</div>
              </div>
              <div style="width:66px;height:66px;border-radius:50%;background:var(--ff-mint-100);color:var(--ff-forest-700);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                ${ui.icon("wrench")}
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-secondary btn-tactile" style="width:100%;" id="ld-sched-maint-btn">
            ${ui.icon("calendar")} Schedule Maintenance
          </button>
        </div>
      </div>
    </div>
  `;

  ui.attachTooltips(container);

  // Responsive adjust for hero grid on mobile
  if (window.innerWidth < 960) {
    const hg = container.querySelector(".ld-hero-grid");
    if (hg) hg.style.gridTemplateColumns = "1fr";
  }

  document.getElementById("ld-back-btn")?.addEventListener("click", () => app.navigate("production-lines"));
  document.getElementById("ld-back-icon")?.addEventListener("click", () => app.navigate("production-lines"));
  document.getElementById("ld-all-activity")?.addEventListener("click", () => app.navigate("monitoring"));
  document.getElementById("ld-view-product-btn")?.addEventListener("click", () => app.navigate("recipes-bom"));

  container.querySelectorAll("#ld-range-tabs [data-range]").forEach((b) => {
    b.addEventListener("click", () => {
      app.viewState.linePerfRange = b.dataset.range;
      app.renderView();
    });
  });

  document.getElementById("ld-toggle-status")?.addEventListener("click", () => {
    if (line.status === "Running") {
      ui.openDowntimeModal(line, () => app.renderView());
    } else {
      window.FoodFlowStore.updateLineStatus(line.id, "Running", "Resumed from Line Details");
      ui.toast(`${line.name} Running`, "Production line resumed.", "success");
      app.renderView();
    }
  });

  document.getElementById("ld-sched-maint-btn")?.addEventListener("click", () => {
    ui.openModal({
      title: `Schedule Maintenance — ${line.name}`,
      body: `
        <div class="field-group" style="margin-bottom:12px;">
          <label class="field-label">Maintenance Date</label>
          <input type="date" class="ff-input" id="maint-date" value="2026-12-28"/>
        </div>
        <div class="field-group">
          <label class="field-label">Checklist / Notes</label>
          <textarea class="ff-textarea" id="maint-note" placeholder="Sanitization, belt tensioning, sensor calibration..."></textarea>
        </div>
      `,
      confirmLabel: "Confirm Maintenance",
      onConfirm: () => {
        const d = document.getElementById("maint-date").value;
        const fmt = d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Dec 28, 2026";
        window.FoodFlowStore.scheduleMaintenance(line.id, fmt, document.getElementById("maint-note").value.trim());
        ui.toast("Maintenance Scheduled", `${line.name} service booked for ${fmt}.`, "success");
        app.renderView();
        return true;
      }
    });
  });
};
