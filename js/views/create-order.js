/* FoodFlow ERP — Screen 6: Create Production Order with Live Raw Materials BOM Check */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews["create-order"] = function (container, app, params = {}) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const canCreate = window.FoodFlowStore.can("canCreateOrder");

  const defaultProd = params.productName
    ? st.products.find((p) => p.name === params.productName) || st.products[0]
    : st.products[0];

  let selectedProdId = defaultProd.id;
  let qty = 10000;
  let selectedLineId = defaultProd.defaultLineId;
  let priority = "High";
  let startDate = "2026-12-23";
  let endDate = "2026-12-23";
  let notes = "";
  let selectedWorkers = ["Alondra Ochoa", "Maryana Ochoa"];

  const workersList = st.users.filter((u) => u.role === "Worker");

  function computeBom(prod, quantity) {
    const factor = (Number(quantity) || 0) / 1000;
    return (prod.bomPer1000 || []).map((b) => {
      const rm = st.rawMaterials.find((r) => r.id === b.materialId);
      const req = Math.round(b.qty * factor);
      const avail = rm ? rm.available : 0;
      const ok = avail >= req;
      return {
        name: rm ? rm.name : b.materialId,
        unit: rm ? rm.unit : "kg",
        required: req,
        available: avail,
        status: ok ? "Available" : avail >= req * 0.7 ? "Low" : "Shortage"
      };
    });
  }

  function renderBomAndSummary() {
    const prod = st.products.find((p) => p.id === selectedProdId) || st.products[0];
    const bomRows = computeBom(prod, qty);
    const estHours = Math.max(1, Math.round((Number(qty) || 0) / (prod.ratePerHour || 1200)));
    const allAvailable = bomRows.every((r) => r.status === "Available");

    const bomEl = document.getElementById("co-bom-body");
    if (bomEl) {
      bomEl.innerHTML = bomRows
        .map(
          (r) => `
          <tr>
            <td><strong>${r.name}</strong></td>
            <td class="tabular-nums">${r.required.toLocaleString()} ${r.unit}</td>
            <td class="tabular-nums">${r.available.toLocaleString()} ${r.unit}</td>
            <td>${ui.badge(r.status)}</td>
          </tr>
        `
        )
        .join("");
    }

    const sumEl = document.getElementById("co-summary-tiles");
    if (sumEl) {
      sumEl.innerHTML = `
        <div class="summary-tile">
          <div style="color:var(--ff-forest-700);">${ui.icon("inventory")}</div>
          <strong class="tabular-nums">${(Number(qty) || 0).toLocaleString()}</strong>
          <span>Total Quantity</span>
        </div>
        <div class="summary-tile">
          <div style="color:var(--ff-forest-700);">${ui.icon("clock")}</div>
          <strong class="tabular-nums">${estHours}h</strong>
          <span>Estimated Time</span>
        </div>
        <div class="summary-tile">
          <div style="color:var(--ff-forest-700);">${ui.icon("reports")}</div>
          <strong class="tabular-nums">${allAvailable ? "100%" : "82%"}</strong>
          <span>Target Output</span>
        </div>
      `;
    }
  }

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("factory")}</div>
          <div>
            <h1 class="page-title">Create Production Order</h1>
            <p class="page-subtitle">Plan and create a new production order</p>
          </div>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary btn-tactile" id="co-back-btn">${ui.icon("arrowLeft")} Back to Orders</button>
        </div>
      </div>

      ${
        !canCreate
          ? `
        <div class="callout-warning" style="margin-bottom:16px;">
          <div class="alert-icon-circle" style="background:var(--ff-warning);color:#FFF;">!</div>
          <div>
            <strong>Permission Notice</strong>
            <div style="font-size:12.5px;color:var(--ff-text-secondary);">Workers can preview BOM checks, while <strong>Leader (Millagros Correa)</strong>, <strong>Supervisor (Mary Luong)</strong>, or <strong>Manager (Jamil Walai)</strong> can submit new production orders.</div>
          </div>
        </div>
      `
          : ""
      }

      <form id="create-order-form">
        <div class="grid-1-1" style="align-items:start;">
          <!-- Left: Order Details Form (Screen 6) -->
          <div class="ff-card stagger-card">
            <div class="card-header">
              <h2 class="card-title">${ui.icon("bom")} Order Details</h2>
            </div>

            <div class="form-grid-2" style="margin-bottom:14px;">
              <div class="field-group">
                <label class="field-label">Product <span class="req">*</span></label>
                <select class="ff-select" id="co-product">
                  ${st.products.map((p) => `<option value="${p.id}" ${p.id === selectedProdId ? "selected" : ""}>${p.name}</option>`).join("")}
                </select>
              </div>
              <div class="field-group">
                <label class="field-label">Quantity (pcs) <span class="req">*</span></label>
                <input type="number" class="ff-input tabular-nums" id="co-qty" value="${qty}" min="500" step="500" required />
              </div>
            </div>

            <div class="form-grid-2" style="margin-bottom:14px;">
              <div class="field-group">
                <label class="field-label">Production Line <span class="req">*</span></label>
                <select class="ff-select" id="co-line">
                  ${st.lines.map((l) => `<option value="${l.id}" ${l.id === selectedLineId ? "selected" : ""}>${l.name} (${l.status})</option>`).join("")}
                </select>
              </div>
              <div class="field-group">
                <label class="field-label">Priority</label>
                <select class="ff-select" id="co-priority">
                  <option value="High" selected>High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div class="form-grid-2" style="margin-bottom:14px;">
              <div class="field-group">
                <label class="field-label">Start Date <span class="req">*</span></label>
                <input type="date" class="ff-input" id="co-start" value="${startDate}" required />
              </div>
              <div class="field-group">
                <label class="field-label">Expected End Date</label>
                <input type="date" class="ff-input" id="co-end" value="${endDate}" />
              </div>
            </div>

            <div class="field-group" style="margin-bottom:14px;">
              <label class="field-label">Assign Floor Crew (Led by Millagros Correa · Supervised by Mary Luong)</label>
              <div style="display:flex;flex-wrap:wrap;gap:7px;">
                ${workersList
                  .map((w) => {
                    const checked = selectedWorkers.includes(w.name);
                    return `
                      <label style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:9px;border:1px solid var(--ff-border);background:${checked ? "var(--ff-mint-50)" : "var(--ff-surface)"};font-size:12.5px;font-weight:600;cursor:pointer;">
                        <input type="checkbox" class="co-worker-cb" value="${w.name}" ${checked ? "checked" : ""} style="accent-color:var(--ff-forest-700);"/>
                        <span>${w.name}</span>
                      </label>
                    `;
                  })
                  .join("")}
              </div>
            </div>

            <div class="field-group">
              <div style="display:flex;justify-content:space-between;">
                <label class="field-label">Notes (Optional)</label>
                <span id="co-notes-count" style="font-size:11.5px;color:var(--ff-text-muted);">0/500</span>
              </div>
              <textarea class="ff-textarea" id="co-notes" maxlength="500" placeholder="Add any notes or special manufacturing instructions...">${notes}</textarea>
            </div>
          </div>

          <!-- Right: Raw Materials Check + Production Summary -->
          <div style="display:flex;flex-direction:column;gap:16px;">
            <div class="ff-card stagger-card">
              <div class="card-header">
                <h2 class="card-title">${ui.icon("inventory")} Raw Materials Check</h2>
                <button type="button" class="btn btn-sm btn-primary btn-tactile" id="co-check-avail-btn">
                  ${ui.icon("refresh")} Check Availability
                </button>
              </div>
              <div class="table-wrap">
                <table class="ff-table">
                  <thead>
                    <tr>
                      <th>Material</th>
                      <th>Required Qty</th>
                      <th>Available Qty</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody id="co-bom-body"></tbody>
                </table>
              </div>
            </div>

            <div class="ff-card stagger-card">
              <div class="card-header">
                <h2 class="card-title">${ui.icon("reports")} Production Summary</h2>
              </div>
              <div class="summary-tiles-3" id="co-summary-tiles"></div>
            </div>
          </div>
        </div>

        <!-- Bottom: Additional Options & Actions (Screen 6) -->
        <div class="ff-card stagger-card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
          <div>
            <div style="font-weight:800;font-size:14px;margin-bottom:10px;display:flex;align-items:center;gap:8px;">
              ${ui.icon("settings")} Additional Options
            </div>
            <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;">
              <label class="login-checkbox"><input type="checkbox" id="co-auto-start" checked /> <span>Auto-Start Production</span></label>
              <label class="login-checkbox"><input type="checkbox" id="co-notify-team" checked /> <span>Notify the Production Team</span></label>
              <label class="login-checkbox"><input type="checkbox" id="co-print-receipt" /> <span>Print Order Receipt</span></label>
            </div>
          </div>
          <div style="display:flex;gap:10px;">
            <button type="button" class="btn btn-secondary btn-tactile" id="co-cancel-btn">Cancel</button>
            <button type="submit" class="btn btn-primary btn-tactile" ${!canCreate ? "disabled" : ""}>
              ${ui.icon("play")} Create Order
            </button>
          </div>
        </div>
      </form>
    </div>
  `;

  renderBomAndSummary();

  document.getElementById("co-back-btn")?.addEventListener("click", () => app.navigate("production-orders"));
  document.getElementById("co-cancel-btn")?.addEventListener("click", () => app.navigate("production-orders"));

  document.getElementById("co-product")?.addEventListener("change", (e) => {
    selectedProdId = e.target.value;
    const prod = st.products.find((p) => p.id === selectedProdId);
    if (prod) {
      selectedLineId = prod.defaultLineId;
      document.getElementById("co-line").value = selectedLineId;
    }
    renderBomAndSummary();
  });

  document.getElementById("co-qty")?.addEventListener("input", (e) => {
    qty = Number(e.target.value) || 0;
    renderBomAndSummary();
  });

  document.getElementById("co-notes")?.addEventListener("input", (e) => {
    document.getElementById("co-notes-count").textContent = `${e.target.value.length}/500`;
  });

  document.getElementById("co-check-avail-btn")?.addEventListener("click", (e) => {
    const svg = e.currentTarget.querySelector("svg");
    if (svg) {
      svg.classList.remove("spin-once");
      void svg.offsetWidth;
      svg.classList.add("spin-once");
    }
    renderBomAndSummary();
    ui.toast("Inventory Verified", "Real-time warehouse stock checked against BOM formula.", "success");
  });

  document.getElementById("create-order-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!canCreate) return;
    const prod = st.products.find((p) => p.id === selectedProdId) || st.products[0];
    const lineId = document.getElementById("co-line").value;
    const workers = Array.from(container.querySelectorAll(".co-worker-cb:checked")).map((c) => c.value);
    const fmtDate = (iso) => {
      try {
        return new Date(iso + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      } catch (_) {
        return "Dec 23, 2026";
      }
    };
    const created = window.FoodFlowStore.createOrder({
      product: prod.name,
      qty: Number(document.getElementById("co-qty").value) || 5000,
      lineId,
      priority: document.getElementById("co-priority").value,
      startDate: fmtDate(document.getElementById("co-start").value),
      endDate: fmtDate(document.getElementById("co-end").value),
      workers,
      notes: document.getElementById("co-notes").value.trim(),
      autoStart: document.getElementById("co-auto-start").checked
    });

    ui.toast("Production Order Created", `${created.id} (${created.product}) is now queued on ${created.lineName}.`, "success");
    if (document.getElementById("co-print-receipt").checked) {
      setTimeout(() => window.print(), 300);
    }
    app.navigate("production-orders", { selectedOrderId: created.id });
  });
};
