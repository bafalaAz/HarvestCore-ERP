/* FoodFlow ERP — Screen 7: Production Planning (Gantt Schedule, Forecast & Resource Rings) */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews["production-planning"] = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;
  const canCreate = window.FoodFlowStore.can("canCreateOrder");

  let horizon = app.viewState.planHorizon || "Week";

  const days = [
    { day: "Mon", date: "Dec 22" },
    { day: "Tue", date: "Dec 23" },
    { day: "Wed", date: "Dec 24" },
    { day: "Thu", date: "Dec 25" },
    { day: "Fri", date: "Dec 26" },
    { day: "Sat", date: "Dec 27" },
    { day: "Sun", date: "Dec 28" }
  ];

  const forecastSets = {
    Week: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      forecast: [82000, 108000, 124000, 136000, 148000, 151000, 142000],
      actual: [68000, 96000, 114000, 128000, 141000, 145000, 138000]
    },
    Month: {
      labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
      forecast: [460000, 495000, 520000, 540000],
      actual: [448000, 490000, 514000, 526000]
    },
    Quarter: {
      labels: ["Oct", "Nov", "Dec"],
      forecast: [1420000, 1560000, 1690000],
      actual: [1395000, 1548000, 1652000]
    }
  };

  const fc = forecastSets[horizon];
  const conflicts = window.FoodFlowStore.getScheduleConflicts();
  const overlapConflicts = conflicts.filter((c) => c.type === "overlap");

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("calendar")}</div>
          <div>
            <h1 class="page-title">Production Planning</h1>
            <p class="page-subtitle">Plan production schedule and optimize resources</p>
          </div>
        </div>
        <div class="page-actions">
          <div class="btn btn-secondary btn-sm" style="cursor:default;">${ui.icon("calendar")} Dec 22 – Dec 28, 2026</div>
          <div class="segmented-control" id="plan-horizon-tabs">
            ${["Week", "Month", "Quarter"].map((h) => `<button type="button" class="segmented-btn ${horizon === h ? "active" : ""}" data-horizon="${h}">${h}</button>`).join("")}
          </div>
        </div>
      </div>

      <!-- 4 KPI Cards (Screen 7) -->
      <div class="kpi-grid">
        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("reports")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Planned Production</div>
              <div class="kpi-value tabular-nums" data-count-to="120000" data-suffix=" pcs">120,000 pcs</div>
              <div class="kpi-delta up">↑ 8% <span style="color:var(--ff-text-muted);font-weight:500;">vs last week</span></div>
            </div>
          </div>
          ${charts.sparkline([94, 98, 102, 108, 112, 117, 120], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("check")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Completed Production</div>
              <div class="kpi-value tabular-nums" data-count-to="115500" data-suffix=" pcs">115,500 pcs</div>
              <div class="kpi-delta up">↑ 6% <span style="color:var(--ff-text-muted);font-weight:500;">vs last week</span></div>
            </div>
          </div>
          ${charts.sparkline([88, 92, 96, 104, 109, 112, 115.5], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("clock")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">On Schedule</div>
              <div class="kpi-value tabular-nums" data-count-to="96.3" data-decimals="1" data-suffix="%">96.3%</div>
              <div class="kpi-delta up">↑ 0.2% <span style="color:var(--ff-text-muted);font-weight:500;">vs last week</span></div>
            </div>
          </div>
          ${charts.sparkline([94.2, 94.8, 95.1, 95.7, 95.9, 96.1, 96.3], "#2F8E4E")}
        </div>

        <div class="kpi-card ff-card-hover stagger-card">
          <div class="kpi-top">
            <div class="kpi-icon amber">${ui.icon("raw")}</div>
            <div class="kpi-meta">
              <div class="kpi-label">Delayed Orders</div>
              <div class="kpi-value tabular-nums" data-count-to="2">2</div>
              <div class="kpi-delta down">↓ 50% <span style="color:var(--ff-text-muted);font-weight:500;">vs last week</span></div>
            </div>
          </div>
          ${charts.sparkline([5, 4, 4, 3, 3, 2, 2], "#2F8E4E")}
        </div>
      </div>

      <!-- Live Schedule Conflict & Capacity Warning Banner -->
      ${
        conflicts.length
          ? `
        <div class="callout-warning stagger-card" style="margin-bottom:16px;justify-content:space-between;flex-wrap:wrap;">
          <div style="display:flex;align-items:flex-start;gap:11px;min-width:220px;flex:1;">
            <div class="alert-icon-circle" style="background:var(--ff-warning);color:#FFF;width:30px;height:30px;">!</div>
            <div>
              <strong style="font-size:13.5px;">Schedule Capacity &amp; Material Check (${conflicts.length} Notice${conflicts.length > 1 ? "s" : ""})</strong>
              <div style="font-size:12px;color:var(--ff-text-secondary);margin-top:2px;">
                ${conflicts.slice(0, 3).map((c) => `• ${c.message}`).join("<br/>")}
              </div>
            </div>
          </div>
          ${
            overlapConflicts.length
              ? `<button type="button" class="btn btn-sm btn-primary btn-tactile" id="plan-auto-resolve-btn">Auto-Resolve Overlap</button>`
              : `<button type="button" class="btn btn-sm btn-secondary btn-tactile" id="plan-goto-rm-btn">Review Stock</button>`
          }
        </div>
      `
          : ""
      }

      <!-- Production Schedule Gantt + Quick Actions -->
      <div class="grid-split-detail" style="margin-bottom:18px;">
        <div class="ff-card stagger-card">
          <div class="card-header">
            <div>
              <h2 class="card-title">${ui.icon("calendar")} Production Schedule</h2>
              <div style="font-size:11.5px;color:var(--ff-text-muted);margin-top:2px;">Drag any batch bar across days/lines or use ◀ ▶ arrows to reschedule</div>
            </div>
            <div style="display:flex;align-items:center;gap:14px;font-size:12px;font-weight:600;color:var(--ff-text-secondary);">
              <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:8px;height:8px;border-radius:50%;background:#1E5631;"></span>Production</span>
              <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:8px;height:8px;border-radius:50%;background:#2B7DE9;"></span>Scheduled</span>
              <span style="display:inline-flex;align-items:center;gap:5px;"><span style="width:8px;height:8px;border-radius:50%;background:#E59500;"></span>Maintenance</span>
            </div>
          </div>

          <div class="gantt-wrap-scroll">
            <div class="gantt-grid">
              <div class="gantt-head-cell">Production Line</div>
              ${days.map((d) => `<div class="gantt-head-cell">${d.day}<br/><span style="font-weight:500;color:var(--ff-text-muted);font-size:10.5px;">${d.date}</span></div>`).join("")}

              ${st.lines
                .map((line) => {
                  const blocks = st.scheduleBlocks.filter((b) => b.lineId === line.id);
                  const rowHeight = Math.max(56, blocks.length * 38 + 18);
                  return `
                    <div class="gantt-row">
                      <div class="gantt-line-label">
                        <span style="color:var(--ff-forest-700);">${ui.icon("factory")}</span>
                        <span>${line.name}</span>
                      </div>
                      <div class="gantt-track-wrap" style="min-height:${rowHeight}px;" data-drop-line="${line.id}">
                        ${days.map((_, dIdx) => `<div class="gantt-bg-cell" data-drop-line="${line.id}" data-drop-day="${dIdx}"></div>`).join("")}
                        ${blocks
                          .map((b, bIdx) => {
                            const leftPct = (b.startDay / 7) * 100;
                            const widthPct = (b.spanDays / 7) * 100;
                            const topPx = 10 + bIdx * 38;
                            return `
                              <div
                                class="gantt-bar ${b.color}"
                                draggable="true"
                                data-block-id="${b.id}"
                                style="top:${topPx}px;left:calc(${leftPct}% + 4px);width:calc(${widthPct}% - 8px);"
                                data-gantt-order="${b.orderId}"
                                data-tooltip="<strong>${b.label}</strong><br/>Drag to reschedule · Click to open ${b.orderId}<br/>Leader: ${b.lead} · Crew: ${b.workers}"
                              >
                                <button type="button" class="gantt-bar-nudge" data-nudge-left="${b.id}" title="Move 1 day earlier">◀</button>
                                <span style="overflow:hidden;text-overflow:ellipsis;flex:1;text-align:center;">${b.label}</span>
                                <button type="button" class="gantt-bar-nudge" data-nudge-right="${b.id}" title="Move 1 day later">▶</button>
                              </div>
                            `;
                          })
                          .join("")}
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header"><h2 class="card-title">${ui.icon("reports")} Quick Actions</h2></div>
          <div style="display:flex;flex-direction:column;gap:9px;">
            <button type="button" class="quick-action-btn" id="plan-create-btn" ${!canCreate ? "disabled" : ""}>${ui.icon("plus")} Create Production Order</button>
            <button type="button" class="quick-action-btn" id="plan-adjust-btn">${ui.icon("calendar")} Adjust Schedule</button>
            <button type="button" class="quick-action-btn" id="plan-lines-btn">${ui.icon("settings")} View Production Lines</button>
            <button type="button" class="quick-action-btn" id="plan-export-btn">${ui.icon("download")} Export Plan</button>
          </div>
        </div>
      </div>

      <!-- Bottom Row: Production Forecast + Upcoming Activities + Resource Availability -->
      <div class="grid-3">
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">Production Forecast</h2>
            <div style="display:flex;gap:10px;font-size:11.5px;font-weight:600;color:var(--ff-text-secondary);">
              <span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:7px;height:7px;border-radius:50%;background:#1E5631;"></span>Forecast</span>
              <span style="display:inline-flex;align-items:center;gap:4px;"><span style="width:7px;height:7px;border-radius:50%;background:#A3B8AC;"></span>Actual</span>
            </div>
          </div>
          ${charts.lineTrend({
            labels: fc.labels,
            unit: "pcs",
            height: 170,
            series: [
              { name: "Forecast", color: "#1E5631", values: fc.forecast },
              { name: "Actual", color: "#A3B8AC", values: fc.actual, dashed: true }
            ]
          })}
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("clock")} Upcoming Activities</h2>
            <button type="button" class="card-link" id="plan-all-act">View All ${ui.icon("arrowRight")}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${st.upcomingActivities
              .slice(0, 4)
              .map(
                (a) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--ff-divider);">
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:13px;">${a.title}</div>
                  <div style="font-size:11.5px;color:var(--ff-text-muted);">${a.time} · ${a.owner}</div>
                </div>
                ${ui.badge(a.status)}
              </div>
            `
              )
              .join("")}
          </div>
        </div>

        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("inventory")} Resource Availability</h2>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding-top:12px;">
            ${charts.radialRing(92, "Materials", "#1E5631")}
            ${charts.radialRing(95, "Machine Capacity", "#2F8E4E")}
            ${charts.radialRing(88, "Labor (9 Staff)", "#1E5631")}
          </div>
        </div>
      </div>
    </div>
  `;

  ui.animateCounters(container);
  ui.attachTooltips(container);

  container.querySelectorAll("#plan-horizon-tabs [data-horizon]").forEach((btn) => {
    btn.addEventListener("click", () => {
      app.viewState.planHorizon = btn.dataset.horizon;
      app.renderView();
    });
  });

  container.querySelectorAll("[data-gantt-order]").forEach((el) => {
    el.addEventListener("click", (e) => {
      if (e.target.closest(".gantt-bar-nudge")) return;
      app.navigate("production-orders", { selectedOrderId: el.dataset.ganttOrder });
    });
  });

  // Drag-and-Drop Gantt Rescheduling
  let draggedBlockId = null;
  container.querySelectorAll(".gantt-bar[draggable='true']").forEach((bar) => {
    bar.addEventListener("dragstart", (e) => {
      draggedBlockId = bar.dataset.blockId;
      bar.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", draggedBlockId);
    });
    bar.addEventListener("dragend", () => {
      bar.classList.remove("dragging");
      container.querySelectorAll(".gantt-bg-cell.drop-hover").forEach((c) => c.classList.remove("drop-hover"));
    });
  });

  container.querySelectorAll(".gantt-bg-cell[data-drop-day]").forEach((cell) => {
    cell.addEventListener("dragover", (e) => {
      e.preventDefault();
      cell.classList.add("drop-hover");
    });
    cell.addEventListener("dragleave", () => cell.classList.remove("drop-hover"));
    cell.addEventListener("drop", (e) => {
      e.preventDefault();
      cell.classList.remove("drop-hover");
      const bid = draggedBlockId || e.dataTransfer.getData("text/plain");
      if (!bid) return;
      const lineId = cell.dataset.dropLine;
      const dayIdx = Number(cell.dataset.dropDay);
      window.FoodFlowStore.moveScheduleBlock(bid, lineId, dayIdx);
      ui.toast("Batch Rescheduled", `Moved block to ${days[dayIdx]?.day} ${days[dayIdx]?.date}.`, "success");
      app.renderView();
    });
  });

  // Touch-friendly ◀ / ▶ Day-Nudge Controls
  container.querySelectorAll("[data-nudge-left]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const blk = st.scheduleBlocks.find((b) => b.id === btn.dataset.nudgeLeft);
      if (!blk) return;
      window.FoodFlowStore.moveScheduleBlock(blk.id, blk.lineId, Math.max(0, blk.startDay - 1));
      app.renderView();
    });
  });
  container.querySelectorAll("[data-nudge-right]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const blk = st.scheduleBlocks.find((b) => b.id === btn.dataset.nudgeRight);
      if (!blk) return;
      window.FoodFlowStore.moveScheduleBlock(blk.id, blk.lineId, Math.min(7 - blk.spanDays, blk.startDay + 1));
      app.renderView();
    });
  });

  document.getElementById("plan-auto-resolve-btn")?.addEventListener("click", () => {
    const fixed = window.FoodFlowStore.autoResolveScheduleConflicts();
    ui.toast("Overlaps Resolved", `Automatically shifted ${fixed} overlapping batch(es) to open line slots.`, "success");
    app.renderView();
  });

  document.getElementById("plan-goto-rm-btn")?.addEventListener("click", () => app.navigate("raw-materials"));

  document.getElementById("plan-create-btn")?.addEventListener("click", () => app.navigate("create-order"));
  document.getElementById("plan-lines-btn")?.addEventListener("click", () => app.navigate("production-lines"));
  document.getElementById("plan-all-act")?.addEventListener("click", () => app.navigate("notifications"));

  document.getElementById("plan-adjust-btn")?.addEventListener("click", () => {
    ui.openModal({
      title: "Adjust Production Schedule Block",
      body: `
        <div class="field-group" style="margin-bottom:12px;">
          <label class="field-label">Select Scheduled Block</label>
          <select class="ff-select" id="adj-block-id">
            ${st.scheduleBlocks.map((b) => `<option value="${b.id}">${b.lineLabel} — ${b.label}</option>`).join("")}
          </select>
        </div>
        <div class="form-grid-2">
          <div class="field-group">
            <label class="field-label">Start Day</label>
            <select class="ff-select" id="adj-start-day">
              ${days.map((d, i) => `<option value="${i}">${d.day} ${d.date}</option>`).join("")}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">Duration (Days)</label>
            <input type="number" class="ff-input" id="adj-span" value="3" min="1" max="5"/>
          </div>
        </div>
      `,
      confirmLabel: "Update Gantt",
      onConfirm: () => {
        const bid = document.getElementById("adj-block-id").value;
        const startDay = Number(document.getElementById("adj-start-day").value);
        const span = Math.max(1, Math.min(7 - startDay, Number(document.getElementById("adj-span").value) || 2));
        const blk = st.scheduleBlocks.find((b) => b.id === bid);
        if (blk) {
          blk.startDay = startDay;
          blk.spanDays = span;
          window.FoodFlowStore.addAudit(`Adjusted schedule block ${blk.label}`);
          window.FoodFlowStore.saveState();
          ui.toast("Schedule Updated", `Moved ${blk.label} on the Gantt planner.`, "success");
          app.renderView();
        }
        return true;
      }
    });
  });

  document.getElementById("plan-export-btn")?.addEventListener("click", () => {
    window.FoodFlowStore.exportCSV(
      "harvestcore-production-plan.csv",
      ["Line", "Batch Label", "Order ID", "Start Day", "Duration (Days)", "Shift Leader", "Operators"],
      st.scheduleBlocks.map((b) => [b.lineLabel, b.label, b.orderId, days[b.startDay]?.date || "Dec 22", b.spanDays, b.lead, b.workers])
    );
    ui.toast("Plan Exported", "Weekly production schedule downloaded as CSV.", "success");
  });
};
