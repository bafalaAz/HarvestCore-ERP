/* HarvestCore ERP — Enterprise Suite Views:
   1. Worker Floor Kiosk ("My Shift")
   2. Digital Shift Handover & Sign-Off Log
   3. QR Batch Traceability, Scanner & Printable Pallet Labels
*/

window.FoodFlowViews = window.FoodFlowViews || {};

/* =========================================================
   1. WORKER FLOOR KIOSK ("MY SHIFT")
   ========================================================= */
window.FoodFlowViews["my-shift"] = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const user = window.FoodFlowStore.getUser();
  const ui = window.FoodFlowUI;
  const gmpTemplate = window.FOODFLOW_SEED.GMP_CHECKLIST_TEMPLATE;

  const workers = st.users.filter((u) => u.role === "Worker");
  const activeWorker =
    user?.role === "Worker"
      ? user
      : workers.find((w) => w.id === app.viewState.kioskWorkerId) || workers[0];

  const shiftInfo = (st.workerShiftState && st.workerShiftState[activeWorker.id]) || {
    clockedIn: false,
    clockInTime: null,
    gmpChecked: []
  };

  const myOrders = st.orders.filter(
    (o) => (o.workers || []).includes(activeWorker.name) && o.status !== "Cancelled"
  );
  const currentOrder =
    myOrders.find((o) => o.status === "In Progress") || myOrders[0] || st.orders[0];
  const orderPct = currentOrder
    ? Math.min(100, Math.round((currentOrder.produced / Math.max(1, currentOrder.qty)) * 100))
    : 0;
  const assignedLineObj =
    st.lines.find((l) => l.name === activeWorker.assignedLine) || st.lines[0];
  const gmpDoneCount = shiftInfo.gmpChecked.length;
  const gmpPct = Math.round((gmpDoneCount / gmpTemplate.length) * 100);

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon" style="background:var(--ff-forest-700);color:#FFF;">${ui.icon("pulse")}</div>
          <div>
            <h1 class="page-title">My Shift · Operator Floor Kiosk</h1>
            <p class="page-subtitle">Touch-friendly floor station for clock-in, GMP readiness, rapid output entry &amp; supervisor escalation</p>
          </div>
        </div>
        <div class="page-actions">
          ${
            user?.role !== "Worker"
              ? `
            <select class="ff-select" id="kiosk-worker-select" style="width:auto;height:38px;padding:0 12px;font-size:13px;">
              ${workers.map((w) => `<option value="${w.id}" ${w.id === activeWorker.id ? "selected" : ""}>Preview: ${w.name} (${w.assignedLine})</option>`).join("")}
            </select>
          `
              : ""
          }
          <button type="button" class="btn ${shiftInfo.clockedIn ? "btn-danger-soft" : "btn-primary"} btn-tactile" id="kiosk-clock-btn">
            ${ui.icon("clock")} ${shiftInfo.clockedIn ? `Clock Out (In since ${shiftInfo.clockInTime})` : "Clock In for Shift"}
          </button>
        </div>
      </div>

      <!-- Active Operator Hero Strip -->
      <div class="ff-card stagger-card" style="margin-bottom:18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:14px;">
            <span class="avatar-circle avatar-lg" style="background:${activeWorker.avatarBg}">${activeWorker.initials}</span>
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong style="font-size:18px;">${activeWorker.name}</strong>
                <span class="role-pill role-worker">${activeWorker.employeeId}</span>
                ${ui.badge(shiftInfo.clockedIn ? "Running" : "Paused")}
              </div>
              <div style="font-size:13px;color:var(--ff-text-secondary);margin-top:3px;">
                ${activeWorker.assignedLine} · ${activeWorker.shift} · Supervisor: <strong>Mary Luong</strong> · Leader: <strong>Millagros Correa</strong>
              </div>
            </div>
          </div>
          <div style="display:flex;gap:12px;align-items:center;">
            <div style="text-align:right;">
              <div style="font-size:11.5px;color:var(--ff-text-muted);font-weight:700;">GMP READINESS</div>
              <div class="tabular-nums" style="font-size:20px;font-weight:800;color:${gmpDoneCount === gmpTemplate.length ? "var(--ff-success)" : "var(--ff-warning)"};">${gmpDoneCount}/${gmpTemplate.length} Verified</div>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-1-1" style="align-items:start;">
        <!-- Left: Active Order + Big Tactile Quick Output Pad -->
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("factory")} Active Floor Order</h2>
            ${currentOrder ? ui.badge(currentOrder.status) : ""}
          </div>

          ${
            currentOrder
              ? `
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
              <img src="${assignedLineObj.image}" alt="${currentOrder.product}" class="thumb-img" style="width:74px;height:52px;"/>
              <div style="flex:1;min-width:0;">
                <div class="tabular-nums" style="font-size:17px;font-weight:800;">${currentOrder.id} · ${currentOrder.product}</div>
                <div style="font-size:12.5px;color:var(--ff-text-secondary);">${currentOrder.lineName} · Target: ${currentOrder.qty.toLocaleString()} ${currentOrder.unit}</div>
              </div>
            </div>

            <div style="margin-bottom:18px;">
              <div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:6px;">
                <span style="color:var(--ff-text-secondary);font-weight:600;">Shift Progress</span>
                <strong class="tabular-nums">${currentOrder.produced.toLocaleString()} / ${currentOrder.qty.toLocaleString()} ${currentOrder.unit} (${orderPct}%)</strong>
              </div>
              <div class="progress-track" style="height:11px;">
                <div class="progress-fill ${currentOrder.status === "In Progress" ? "progress-fill-running" : ""}" style="width:${orderPct}%;"></div>
              </div>
            </div>

            <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--ff-text-muted);margin-bottom:9px;">Quick Output Entry Pad</div>
            <div class="kiosk-pad-grid">
              <button type="button" class="kiosk-big-btn" data-quick-add="250">+250<span>${currentOrder.unit}</span></button>
              <button type="button" class="kiosk-big-btn" data-quick-add="500">+500<span>${currentOrder.unit}</span></button>
              <button type="button" class="kiosk-big-btn" data-quick-add="1000">+1,000<span>${currentOrder.unit}</span></button>
              <button type="button" class="kiosk-big-btn" id="kiosk-custom-add">Custom<span>Enter Qty</span></button>
            </div>
          `
              : `<p style="color:var(--ff-text-muted);">No active order assigned.</p>`
          }

          <!-- One-Tap Call Supervisor / Escalation -->
          <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--ff-divider);">
            <div style="font-weight:800;font-size:14px;margin-bottom:10px;display:flex;align-items:center;gap:8px;color:var(--ff-danger-text);">
              ${ui.icon("bell")} Call Supervisor (Mary Luong) / Report Floor Issue
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <button type="button" class="btn btn-danger-soft btn-tactile" data-escalate="Mechanical Jam">Mechanical Jam</button>
              <button type="button" class="btn btn-secondary btn-tactile" data-escalate="Low Raw Material">Low Raw Material</button>
              <button type="button" class="btn btn-secondary btn-tactile" data-escalate="Quality Concern">Quality Concern</button>
              <button type="button" class="btn btn-danger-soft btn-tactile" data-escalate="Safety / Spill">Safety / Spill Alert</button>
            </div>
          </div>
        </div>

        <!-- Right: Pre-Shift GMP & Food Safety Checklist -->
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("qc")} Pre-Shift GMP &amp; Sanitation Checklist</h2>
            <span class="tabular-nums" style="font-weight:800;color:var(--ff-forest-700);">${gmpPct}%</span>
          </div>
          <div class="progress-track" style="height:8px;margin-bottom:14px;">
            <div class="progress-fill" style="width:${gmpPct}%;"></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:9px;">
            ${gmpTemplate
              .map((item) => {
                const checked = shiftInfo.gmpChecked.includes(item.id);
                return `
                  <label class="gmp-item ${checked ? "checked" : ""}">
                    <input type="checkbox" data-gmp-toggle="${item.id}" ${checked ? "checked" : ""}/>
                    <span style="font-size:13.5px;font-weight:600;color:var(--ff-text-primary);">${item.label}</span>
                  </label>
                `;
              })
              .join("")}
          </div>

          <div class="${gmpDoneCount === gmpTemplate.length ? "callout-success" : "callout-warning"}" style="margin-top:16px;">
            <div>
              <strong>${gmpDoneCount === gmpTemplate.length ? "Line Cleared for Food Production" : "Complete Pre-Shift GMP Checks"}</strong>
              <div style="font-size:12px;color:var(--ff-text-secondary);">${
                gmpDoneCount === gmpTemplate.length
                  ? `All 5 HACCP & GMP safety checks signed by ${activeWorker.name}.`
                  : `${gmpTemplate.length - gmpDoneCount} item(s) remaining before full-speed startup.`
              }</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("kiosk-worker-select")?.addEventListener("change", (e) => {
    app.viewState.kioskWorkerId = e.target.value;
    app.renderView();
  });

  document.getElementById("kiosk-clock-btn")?.addEventListener("click", () => {
    const isNowIn = window.FoodFlowStore.toggleWorkerClock(activeWorker.id);
    ui.toast(
      isNowIn ? "Clocked In" : "Clocked Out",
      `${activeWorker.name} ${isNowIn ? "started shift on " + activeWorker.assignedLine : "completed shift"}.`,
      isNowIn ? "success" : "info"
    );
    app.renderView();
  });

  container.querySelectorAll("[data-quick-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!currentOrder) return;
      const qty = Number(btn.dataset.quickAdd);
      window.FoodFlowStore.logOrderOutput(currentOrder.id, qty);
      ui.toast("Output Logged", `+${qty.toLocaleString()} ${currentOrder.unit} recorded on ${currentOrder.id}!`, "success");
      app.renderView();
    });
  });

  document.getElementById("kiosk-custom-add")?.addEventListener("click", () => {
    if (!currentOrder) return;
    ui.openModal({
      title: `Custom Output — ${currentOrder.id}`,
      body: `
        <div class="field-group">
          <label class="field-label">Units Produced (${currentOrder.unit})</label>
          <input type="number" class="ff-input" id="kiosk-custom-qty" value="750" min="1" />
        </div>
      `,
      confirmLabel: "Record Output",
      onConfirm: () => {
        const q = Number(document.getElementById("kiosk-custom-qty").value) || 0;
        if (q <= 0) return false;
        window.FoodFlowStore.logOrderOutput(currentOrder.id, q);
        ui.toast("Output Logged", `+${q.toLocaleString()} ${currentOrder.unit} added to ${currentOrder.id}.`, "success");
        app.renderView();
        return true;
      }
    });
  });

  container.querySelectorAll("[data-gmp-toggle]").forEach((cb) => {
    cb.addEventListener("change", () => {
      window.FoodFlowStore.toggleGMPItem(activeWorker.id, cb.dataset.gmpToggle);
      app.renderView();
    });
  });

  container.querySelectorAll("[data-escalate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.escalate;
      ui.openModal({
        title: `Escalate to Mary Luong (Supervisor) — ${cat}`,
        body: `
          <p style="margin:0 0 12px;color:var(--ff-text-secondary);">Sending high-priority alert from <strong>${activeWorker.name}</strong> on <strong>${activeWorker.assignedLine}</strong>.</p>
          <div class="field-group">
            <label class="field-label">Issue Details</label>
            <textarea class="ff-textarea" id="esc-notes" placeholder="Describe what happened so Mary Luong &amp; Millagros Correa can assist immediately...">${cat} noticed on ${activeWorker.assignedLine}; requesting floor check.</textarea>
          </div>
        `,
        confirmLabel: "Send Immediate Alert",
        onConfirm: () => {
          window.FoodFlowStore.escalateFloorIssue({
            category: cat,
            lineName: activeWorker.assignedLine,
            details: document.getElementById("esc-notes").value.trim() || cat
          });
          ui.toast("Supervisor Notified", `High-priority ${cat} alert routed to Mary Luong & Millagros Correa.`, "warning");
          app.updateNavHighlights();
          return true;
        }
      });
    });
  });
};

/* =========================================================
   2. DIGITAL SHIFT HANDOVER & SIGN-OFF LOG
   ========================================================= */
window.FoodFlowViews["shift-handover"] = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const user = window.FoodFlowStore.getUser();
  const ui = window.FoodFlowUI;
  const oee = window.FoodFlowStore.computeOEE();

  const canSubmit = ["Leader", "Supervisor", "Manager"].includes(user?.role);
  const canSupSign = ["Supervisor", "Manager"].includes(user?.role);
  const canMgrApprove = user?.role === "Manager";

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("bom")}</div>
          <div>
            <h1 class="page-title">Digital Shift Handover &amp; Sign-Off</h1>
            <p class="page-subtitle">Structured Leader → Supervisor → Manager accountability trail across Morning, Afternoon &amp; Night shifts</p>
          </div>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary btn-tactile" id="sh-export-btn">${ui.icon("download")} Export Log CSV</button>
          <button type="button" class="btn btn-primary btn-tactile" id="sh-new-btn" ${!canSubmit ? "disabled" : ""}>${ui.icon("plus")} Submit Shift Handover</button>
        </div>
      </div>

      <!-- 3-Tier Sign-Off Chain Banner -->
      <div class="grid-3">
        <div class="ff-card stagger-card">
          <span class="role-pill role-leader">Step 1 · Shift Leader</span>
          <div style="font-weight:800;font-size:15px;margin-top:8px;">Millagros Correa</div>
          <div style="font-size:12.5px;color:var(--ff-text-secondary);margin-top:3px;">Logs shift output, scrap kg, line readiness &amp; open handoff items.</div>
        </div>
        <div class="ff-card stagger-card">
          <span class="role-pill role-supervisor">Step 2 · Supervisor Sign-Off</span>
          <div style="font-weight:800;font-size:15px;margin-top:8px;">Mary Luong</div>
          <div style="font-size:12.5px;color:var(--ff-text-secondary);margin-top:3px;">Audits downtime, GMP checks &amp; stamps verified digital signature.</div>
        </div>
        <div class="ff-card stagger-card">
          <span class="role-pill role-manager">Step 3 · Executive Approval</span>
          <div style="font-weight:800;font-size:15px;margin-top:8px;">Jamil Walai</div>
          <div style="font-size:12.5px;color:var(--ff-text-secondary);margin-top:3px;">Reviews shift OEE (${oee.oee}%) and gives final plant manager lock.</div>
        </div>
      </div>

      <!-- Handover Cards -->
      <div style="display:flex;flex-direction:column;gap:14px;">
        ${st.shiftHandovers
          .map(
            (sh) => `
          <div class="ff-card stagger-card">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
              <div>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                  <h2 style="margin:0;font-size:17px;font-weight:800;">${sh.shift}</h2>
                  ${ui.badge(sh.status === "Manager Approved" ? "Approved" : sh.status === "Supervisor Signed" ? "In Progress" : "Pending")}
                </div>
                <div style="font-size:12.5px;color:var(--ff-text-muted);margin-top:3px;">${sh.date} · Submitted by <strong>${sh.leader}</strong> at ${sh.leaderSignedAt}</div>
              </div>
              <div style="display:flex;gap:14px;flex-wrap:wrap;">
                <div style="text-align:right;"><div style="font-size:11px;color:var(--ff-text-muted);font-weight:700;">OUTPUT</div><strong class="tabular-nums" style="font-size:16px;">${sh.totalUnits.toLocaleString()} pcs</strong></div>
                <div style="text-align:right;"><div style="font-size:11px;color:var(--ff-text-muted);font-weight:700;">SCRAP</div><strong class="tabular-nums" style="font-size:16px;">${sh.scrapKg} kg</strong></div>
                <div style="text-align:right;"><div style="font-size:11px;color:var(--ff-text-muted);font-weight:700;">SHIFT OEE</div><strong class="tabular-nums" style="font-size:16px;color:var(--ff-forest-700);">${sh.oee}%</strong></div>
              </div>
            </div>

            <div class="grid-1-1" style="margin-bottom:14px;">
              <div style="padding:12px;border-radius:11px;background:var(--ff-mint-50);border:1px solid var(--ff-mint-100);">
                <div style="font-size:11.5px;font-weight:800;color:var(--ff-forest-800);margin-bottom:4px;">SHIFT HIGHLIGHTS</div>
                <div style="font-size:13px;color:var(--ff-text-primary);">${sh.highlights}</div>
              </div>
              <div style="padding:12px;border-radius:11px;background:var(--ff-bg);border:1px solid var(--ff-border);">
                <div style="font-size:11.5px;font-weight:800;color:var(--ff-text-secondary);margin-bottom:4px;">OPEN ISSUES &amp; HANDOFF NOTES</div>
                <div style="font-size:13px;color:var(--ff-text-primary);">${sh.openIssues}</div>
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--ff-divider);">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                ${
                  sh.supervisorSigCode
                    ? `<span class="sig-seal">✓ Supervisor: ${sh.supervisor} · ${sh.supervisorSigCode}</span>`
                    : `<span style="font-size:12px;color:var(--ff-warning-text);font-weight:700;">Awaiting Mary Luong (Supervisor) sign-off</span>`
                }
                ${
                  sh.managerSigCode
                    ? `<span class="sig-seal" style="background:var(--ff-success-bg);">✓ Manager: ${sh.manager} · ${sh.managerSigCode}</span>`
                    : `<span style="font-size:12px;color:var(--ff-text-muted);">Awaiting Jamil Walai (Manager) final lock</span>`
                }
              </div>

              <div style="display:flex;gap:8px;">
                ${
                  !sh.supervisorSigCode && canSupSign
                    ? `<button type="button" class="btn btn-sm btn-primary btn-tactile" data-sign-sup="${sh.id}">Sign Off as Supervisor</button>`
                    : ""
                }
                ${
                  sh.supervisorSigCode && !sh.managerSigCode && canMgrApprove
                    ? `<button type="button" class="btn btn-sm btn-primary btn-tactile" data-sign-mgr="${sh.id}">Executive Manager Approve</button>`
                    : ""
                }
              </div>
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `;

  document.getElementById("sh-new-btn")?.addEventListener("click", () => {
    ui.openModal({
      title: "Submit Digital Shift Handover",
      body: `
        <div class="field-group" style="margin-bottom:12px;">
          <label class="field-label">Shift Window</label>
          <select class="ff-select" id="sh-shift">
            <option>Afternoon Shift (02:00 PM – 10:00 PM)</option>
            <option>Night Shift (10:00 PM – 06:00 AM)</option>
            <option>Morning Shift (06:00 AM – 02:00 PM)</option>
          </select>
        </div>
        <div class="form-grid-2" style="margin-bottom:12px;">
          <div class="field-group"><label class="field-label">Total Units Produced</label><input type="number" class="ff-input" id="sh-units" value="29600"/></div>
          <div class="field-group"><label class="field-label">Scrap / Waste (kg)</label><input type="number" class="ff-input" id="sh-scrap" value="26"/></div>
        </div>
        <div class="field-group" style="margin-bottom:12px;">
          <label class="field-label">Shift Highlights</label>
          <textarea class="ff-textarea" id="sh-high" placeholder="Key line milestones, operator performance..."></textarea>
        </div>
        <div class="field-group">
          <label class="field-label">Open Issues for Incoming Shift</label>
          <textarea class="ff-textarea" id="sh-issues" placeholder="Pending maintenance, low materials, QC holds..."></textarea>
        </div>
      `,
      confirmLabel: "Submit & Sign as Leader",
      onConfirm: () => {
        window.FoodFlowStore.createShiftHandover({
          shift: document.getElementById("sh-shift").value,
          totalUnits: document.getElementById("sh-units").value,
          scrapKg: document.getElementById("sh-scrap").value,
          highlights: document.getElementById("sh-high").value.trim(),
          openIssues: document.getElementById("sh-issues").value.trim()
        });
        ui.toast("Handover Submitted", "Shift handover logged and queued for Supervisor Mary Luong.", "success");
        app.renderView();
        return true;
      }
    });
  });

  container.querySelectorAll("[data-sign-sup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.FoodFlowStore.signShiftHandover(btn.dataset.signSup, "supervisor");
      ui.toast("Supervisor Signed", "Digital signature stamped and routed to Manager Jamil Walai.", "success");
      app.renderView();
    });
  });

  container.querySelectorAll("[data-sign-mgr]").forEach((btn) => {
    btn.addEventListener("click", () => {
      window.FoodFlowStore.signShiftHandover(btn.dataset.signMgr, "manager");
      ui.toast("Executive Approved", "Shift handover locked with Plant Manager signature.", "success");
      app.renderView();
    });
  });

  document.getElementById("sh-export-btn")?.addEventListener("click", () => {
    window.FoodFlowStore.exportCSV(
      "harvestcore-shift-handovers.csv",
      ["Date", "Shift", "Leader", "Units", "Scrap kg", "OEE %", "Status", "Supervisor Sig", "Manager Sig"],
      st.shiftHandovers.map((s) => [s.date, s.shift, s.leader, s.totalUnits, s.scrapKg, s.oee, s.status, s.supervisorSigCode || "", s.managerSigCode || ""])
    );
    ui.toast("CSV Exported", "Shift handover ledger downloaded.", "success");
  });
};

/* =========================================================
   3. QR BATCH TRACEABILITY & PRINTABLE PALLET LABELS
   ========================================================= */
window.FoodFlowViews.traceability = function (container, app, params = {}) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;

  let query = app.viewState.traceQuery || "";
  let selectedId = params.batchId || app.viewState.traceBatchId || st.traceBatches[0]?.batchId;

  const filtered = st.traceBatches.filter((b) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      b.batchId.toLowerCase().includes(q) ||
      b.orderId.toLowerCase().includes(q) ||
      b.product.toLowerCase().includes(q) ||
      b.rawLots.some((l) => l.lot.toLowerCase().includes(q) || l.supplier.toLowerCase().includes(q))
    );
  });

  const batch = filtered.find((b) => b.batchId === selectedId) || filtered[0] || st.traceBatches[0];
  if (batch) app.viewState.traceBatchId = batch.batchId;

  const qrPayload = batch ? `HARVESTCORE|BATCH:${batch.batchId}|ORDER:${batch.orderId}|PROD:${batch.product}|EXP:${batch.expiryDate}` : "HARVESTCORE";

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("qr")}</div>
          <div>
            <h1 class="page-title">QR Batch Traceability &amp; Pallet Labels</h1>
            <p class="page-subtitle">Instant 1-click farm-to-pallet lot genealogy, recall readiness &amp; thermal QR label printing</p>
          </div>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary btn-tactile" id="tr-scan-btn">${ui.icon("camera")} Scan QR / Barcode</button>
          <button type="button" class="btn btn-primary btn-tactile" id="tr-print-label-btn">${ui.icon("qr")} Print Pallet QR Label</button>
        </div>
      </div>

      <!-- Batch Selector + Search -->
      <div class="filter-pills-bar">
        <div class="filter-pills">
          ${st.traceBatches
            .map(
              (b) => `<button type="button" class="filter-pill ${batch && b.batchId === batch.batchId ? "active" : ""}" data-pick-batch="${b.batchId}">#${b.batchId} · ${b.product.split(" ")[0]}</button>`
            )
            .join("")}
        </div>
        <div style="position:relative;min-width:240px;">
          <input class="ff-input" id="tr-search-input" value="${query}" placeholder="Trace Batch #, Lot #, Supplier..." style="height:36px;padding-left:34px;"/>
          <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--ff-text-muted);">${ui.icon("search")}</span>
        </div>
      </div>

      ${
        batch
          ? `
        <!-- 4-Stage Visual Traceability Chain -->
        <div class="trace-chain">
          <div class="trace-stage stagger-card ff-card-hover">
            <div class="trace-step-num">1</div>
            <div style="font-weight:800;font-size:14px;margin-bottom:6px;">Raw Material Lots</div>
            <div style="display:flex;flex-direction:column;gap:5px;">
              ${batch.rawLots.map((l) => `<div style="font-size:12px;"><strong>${l.lot}</strong> · ${l.material}<br/><span style="color:var(--ff-text-muted);">${l.supplier} (${l.qtyUsed})</span></div>`).join("")}
            </div>
          </div>

          <div class="trace-stage stagger-card ff-card-hover">
            <div class="trace-step-num">2</div>
            <div style="font-weight:800;font-size:14px;margin-bottom:6px;">Production &amp; Floor Crew</div>
            <div class="kv-row"><span>Order</span><strong>${batch.orderId}</strong></div>
            <div class="kv-row"><span>Line</span><strong>${batch.line}</strong></div>
            <div class="kv-row"><span>Supervisor</span><strong>${batch.supervisor}</strong></div>
            <div class="kv-row"><span>Leader</span><strong>${batch.leader}</strong></div>
            <div class="kv-row"><span>Operators</span><strong>${batch.operators.join(", ")}</strong></div>
          </div>

          <div class="trace-stage stagger-card ff-card-hover">
            <div class="trace-step-num">3</div>
            <div style="font-weight:800;font-size:14px;margin-bottom:6px;">HACCP Lab QC Sign-Off</div>
            <div style="margin-bottom:8px;">${ui.badge(batch.status)}</div>
            <div style="font-size:12.5px;font-weight:700;margin-bottom:4px;">${batch.qcId}</div>
            <div style="font-size:12.5px;color:var(--ff-text-secondary);">${batch.qcSummary}</div>
          </div>

          <div class="trace-stage stagger-card ff-card-hover">
            <div class="trace-step-num">4</div>
            <div style="font-weight:800;font-size:14px;margin-bottom:6px;">Finished Pallet &amp; Dispatch</div>
            <div style="font-size:13px;font-weight:700;">${batch.product} (${batch.qty})</div>
            <div style="font-size:12px;color:var(--ff-text-secondary);margin:6px 0;">${batch.dispatch}</div>
            <div class="callout-success" style="padding:8px 10px;margin-top:8px;">
              <div style="font-size:11.5px;"><strong>100% Traceable</strong> · Mock recall time: <strong>&lt; 3 sec</strong></div>
            </div>
          </div>
        </div>

        <!-- Live Pallet QR Label Preview + Recall Impact -->
        <div class="grid-1-1">
          <div class="ff-card stagger-card">
            <div class="card-header">
              <h2 class="card-title">${ui.icon("qr")} Printable Pallet Shipping Label</h2>
              <button type="button" class="btn btn-sm btn-primary btn-tactile" id="tr-print-inline">Print Label</button>
            </div>
            <div class="pallet-label-sheet">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;">
                <div style="flex:1;min-width:200px;">
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                    ${ui.brandSvg(24)}
                    <strong style="font-size:14px;letter-spacing:0.06em;">HARVESTCORE ERP · PALLET TAG</strong>
                  </div>
                  <div style="font-size:20px;font-weight:800;margin-bottom:4px;">${batch.product}</div>
                  <div class="tabular-nums" style="font-size:13px;font-weight:700;color:#1E5631;">BATCH #${batch.batchId} · ORDER ${batch.orderId}</div>
                  <div style="margin-top:10px;font-size:12px;line-height:1.65;">
                    <div><strong>Qty:</strong> ${batch.qty} &nbsp;|&nbsp; <strong>Line:</strong> ${batch.line}</div>
                    <div><strong>MFG:</strong> ${batch.producedDate} &nbsp;|&nbsp; <strong>EXP:</strong> ${batch.expiryDate}</div>
                    <div><strong>QC:</strong> ${batch.qcId} (${batch.status})</div>
                    <div><strong>Crew:</strong> ${batch.operators.join(", ")} (Sup: ${batch.supervisor})</div>
                  </div>
                </div>
                <div style="text-align:center;">
                  ${charts.qrSvg(qrPayload, 132)}
                  <div style="font-family:monospace;font-size:10.5px;margin-top:5px;font-weight:700;">${batch.batchId}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="ff-card stagger-card">
            <div class="card-header">
              <h2 class="card-title">Ingredient Lot Breakdown</h2>
              <button type="button" class="btn btn-sm btn-secondary btn-tactile" id="tr-haccp-pdf">HACCP Audit Sheet</button>
            </div>
            <div class="table-wrap">
              <table class="ff-table">
                <thead><tr><th>Lot Code</th><th>Material</th><th>Supplier</th><th>Consumed</th></tr></thead>
                <tbody>
                  ${batch.rawLots.map((l) => `<tr><td class="tabular-nums"><strong>${l.lot}</strong></td><td>${l.material}</td><td>${l.supplier}</td><td class="tabular-nums">${l.qtyUsed}</td></tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `
          : ""
      }
    </div>
  `;

  container.querySelectorAll("[data-pick-batch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      app.viewState.traceBatchId = btn.dataset.pickBatch;
      app.renderView();
    });
  });

  document.getElementById("tr-search-input")?.addEventListener("input", (e) => {
    app.viewState.traceQuery = e.target.value;
    app.renderView();
  });

  const openPrint = () => {
    if (batch) ui.openPalletLabelModal(batch);
  };
  document.getElementById("tr-print-label-btn")?.addEventListener("click", openPrint);
  document.getElementById("tr-print-inline")?.addEventListener("click", openPrint);
  document.getElementById("tr-haccp-pdf")?.addEventListener("click", () => ui.openHACCPReportModal());

  document.getElementById("tr-scan-btn")?.addEventListener("click", () => {
    ui.openQRScannerModal((foundBatchId) => {
      app.viewState.traceBatchId = foundBatchId;
      app.renderView();
    });
  });
};
