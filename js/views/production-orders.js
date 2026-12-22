/* FoodFlow ERP — Screen 5: Production Orders (Primary Referenced Facebook Screen!) */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews["production-orders"] = function (container, app, params = {}) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const canCreate = window.FoodFlowStore.can("canCreateOrder");
  const canCancel = window.FoodFlowStore.can("canCancelOrder");

  let filter = app.viewState.poFilter || "All";
  let page = app.viewState.poPage || 1;
  const pageSize = 8;

  const counts = {
    All: st.orders.length,
    "In Progress": st.orders.filter((o) => o.status === "In Progress").length,
    Completed: st.orders.filter((o) => o.status === "Completed").length,
    Pending: st.orders.filter((o) => o.status === "Pending" || o.status === "Planned").length,
    Cancelled: st.orders.filter((o) => o.status === "Cancelled").length
  };

  const filtered = st.orders.filter((o) => {
    if (filter === "Pending") return o.status === "Pending" || o.status === "Planned";
    if (filter !== "All") return o.status === filter;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (page > totalPages) page = 1;
  const slice = filtered.slice((page - 1) * pageSize, page * pageSize);

  const selectedId = params.selectedOrderId || app.viewState.selectedOrderId || slice[0]?.id || st.orders[0]?.id;
  const selected = st.orders.find((o) => o.id === selectedId) || slice[0] || st.orders[0];
  if (selected) app.viewState.selectedOrderId = selected.id;

  const prodMeta = selected ? st.products.find((p) => p.name === selected.product) : null;
  const selectedPct = selected ? Math.min(100, Math.round((selected.produced / Math.max(1, selected.qty)) * 100)) : 0;

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("factory")}</div>
          <div>
            <h1 class="page-title">Production Orders</h1>
            <p class="page-subtitle">Manage and track all production orders</p>
          </div>
        </div>
        <div class="page-actions">
          ${
            canCreate
              ? `<button type="button" class="btn btn-primary btn-tactile" id="po-new-order-btn">${ui.icon("plus")} New Production Order</button>`
              : ""
          }
          <button type="button" class="btn btn-secondary btn-tactile" id="po-export-btn">${ui.icon("download")} Export CSV</button>
        </div>
      </div>

      <!-- Filter Pills & Date Range (exact match to Screen 5) -->
      <div class="filter-pills-bar">
        <div class="filter-pills">
          ${[
            ["All", `All (${counts.All})`],
            ["In Progress", `In Progress (${counts["In Progress"]})`],
            ["Completed", `Completed (${counts.Completed})`],
            ["Pending", `Pending (${counts.Pending})`],
            ["Cancelled", `Cancelled (${counts.Cancelled})`]
          ]
            .map(([k, lbl]) => `<button type="button" class="filter-pill ${filter === k ? "active" : ""}" data-po-filter="${k}">${lbl}</button>`)
            .join("")}
        </div>
        <div class="btn btn-secondary btn-sm" style="cursor:default;">
          ${ui.icon("calendar")} <span>Dec 1 – Dec 31, 2026</span>
        </div>
      </div>

      <!-- 4 Compact KPI Cards -->
      <div class="kpi-grid">
        <div class="kpi-card ff-card-hover stagger-card" style="min-height:92px;padding-bottom:14px;">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("inventory")}</div>
            <div class="kpi-meta">
              <div class="kpi-value tabular-nums" data-count-to="${counts.All}">${counts.All}</div>
              <div class="kpi-label">Total Orders</div>
              <div class="kpi-delta up" style="margin-top:3px;">↑ 12%</div>
            </div>
          </div>
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="min-height:92px;padding-bottom:14px;">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("play")}</div>
            <div class="kpi-meta">
              <div class="kpi-value tabular-nums" data-count-to="${counts["In Progress"]}">${counts["In Progress"]}</div>
              <div class="kpi-label">In Progress</div>
              <div class="kpi-delta flat" style="margin-top:3px;">↑ 0%</div>
            </div>
          </div>
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="min-height:92px;padding-bottom:14px;">
          <div class="kpi-top">
            <div class="kpi-icon">${ui.icon("check")}</div>
            <div class="kpi-meta">
              <div class="kpi-value tabular-nums" data-count-to="${counts.Completed}">${counts.Completed}</div>
              <div class="kpi-label">Completed</div>
              <div class="kpi-delta up" style="margin-top:3px;">↑ 11%</div>
            </div>
          </div>
        </div>

        <div class="kpi-card ff-card-hover stagger-card" style="min-height:92px;padding-bottom:14px;">
          <div class="kpi-top">
            <div class="kpi-icon amber">${ui.icon("clock")}</div>
            <div class="kpi-meta">
              <div class="kpi-value tabular-nums" data-count-to="${counts.Pending}">${counts.Pending}</div>
              <div class="kpi-label">Pending</div>
              <div class="kpi-delta down" style="margin-top:3px;">↓ 20%</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Split Table + Order Details Inspector (exact match to Screen 5) -->
      <div class="grid-split-detail">
        <div class="ff-card stagger-card">
          <div class="table-wrap">
            <table class="ff-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Order Number</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Status</th>
                  <th>Start Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                ${slice
                  .map((o, idx) => `
                    <tr class="${selected && selected.id === o.id ? "selected-row" : ""}" data-select-order="${o.id}">
                      <td class="tabular-nums" style="color:var(--ff-text-muted);">${(page - 1) * pageSize + idx + 1}</td>
                      <td><strong class="tabular-nums">${o.id}</strong></td>
                      <td>${o.product}</td>
                      <td class="tabular-nums">${o.qty.toLocaleString()} ${o.unit}</td>
                      <td>${ui.badge(o.status)}</td>
                      <td style="white-space:nowrap;color:var(--ff-text-secondary);">${o.startDate}</td>
                      <td>
                        <button type="button" class="btn btn-sm btn-secondary btn-tactile" data-select-order="${o.id}">View</button>
                      </td>
                    </tr>
                  `)
                  .join("")}
              </tbody>
            </table>
          </div>

          <div class="table-footer">
            <span>Showing ${filtered.length ? (page - 1) * pageSize + 1 : 0}–${Math.min(page * pageSize, filtered.length)} of ${filtered.length} orders</span>
            <div class="pagination">
              <button type="button" class="page-btn" id="po-prev" ${page <= 1 ? "disabled" : ""}>‹</button>
              ${Array.from({ length: totalPages }, (_, i) => `<button type="button" class="page-btn ${page === i + 1 ? "active" : ""}" data-po-page="${i + 1}">${i + 1}</button>`).join("")}
              <button type="button" class="page-btn" id="po-next" ${page >= totalPages ? "disabled" : ""}>›</button>
            </div>
          </div>
        </div>

        <!-- Right Order Details Panel -->
        ${
          selected
            ? `
          <div class="ff-card slide-panel-animate" id="order-details-card">
            <div class="card-header" style="margin-bottom:12px;">
              <h2 class="card-title">${ui.icon("bom")} Order Details</h2>
              ${ui.badge(selected.status)}
            </div>

            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px;">
              <div>
                <div class="tabular-nums" style="font-size:18px;font-weight:800;color:var(--ff-text-primary);">${selected.id}</div>
                <div style="font-size:13px;color:var(--ff-text-secondary);margin-top:2px;">${selected.product}</div>
                <div style="font-size:11.5px;color:var(--ff-text-muted);margin-top:4px;">Priority: <strong>${selected.priority}</strong></div>
              </div>
              <img src="${prodMeta?.image || "assets/images/line-beverage.jpg"}" alt="${selected.product}" style="width:128px;height:82px;border-radius:11px;object-fit:cover;border:1px solid var(--ff-border);flex-shrink:0;"/>
            </div>

            <div class="kv-row"><span>Quantity</span><strong class="tabular-nums">${selected.qty.toLocaleString()} ${selected.unit}</strong></div>
            <div style="padding:8px 0;border-bottom:1px solid var(--ff-divider);">
              <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
                <span style="color:var(--ff-text-secondary);">Produced</span>
                <strong class="tabular-nums">${selected.produced.toLocaleString()} ${selected.unit} (${selectedPct}%)</strong>
              </div>
              <div class="progress-track">
                <div class="progress-fill ${selected.status === "In Progress" ? "progress-fill-running" : ""}" style="width:${selectedPct}%;"></div>
              </div>
            </div>
            <div class="kv-row"><span>Start Date</span><strong>${selected.startDate} – ${selected.startTime}</strong></div>
            <div class="kv-row"><span>Expected End</span><strong>${selected.expectedEnd}</strong></div>
            <div class="kv-row"><span>Production Line</span><strong>${selected.lineName}</strong></div>
            <div class="kv-row"><span>Shift Leader</span><strong>${selected.leader}</strong></div>
            <div class="kv-row"><span>Assigned Operators</span><strong>${(selected.workers || []).join(", ")}</strong></div>

            <div class="${selected.status === "Cancelled" ? "callout-warning" : "callout-success"}" style="margin:14px 0;">
              <div class="alert-icon-circle" style="width:30px;height:30px;background:${selected.status === "Cancelled" ? "var(--ff-danger)" : "var(--ff-forest-700)"};color:#FFF;">
                ${ui.icon("check")}
              </div>
              <div>
                <div style="font-weight:800;font-size:13px;">${selected.status === "Completed" ? "Order Complete" : selected.status === "Cancelled" ? "Order Cancelled" : "On Track"}</div>
                <div style="font-size:12px;color:var(--ff-text-secondary);">${selected.notes || "Production is on schedule."}</div>
              </div>
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;gap:8px;">
                <button type="button" class="btn btn-primary btn-tactile" style="flex:1;" id="po-log-output-btn" ${selected.status === "Completed" || selected.status === "Cancelled" ? "disabled" : ""}>
                  ${ui.icon("plus")} Log Output
                </button>
                <button type="button" class="btn btn-secondary btn-tactile" style="flex:1;" id="po-view-line-btn">
                  ${ui.icon("reports")} View Progress
                </button>
              </div>
              <button type="button" class="btn btn-sm btn-soft btn-tactile" id="po-trace-qr-btn">
                ${ui.icon("qr")} Trace Batch Genealogy &amp; Print QR Label
              </button>
              ${
                canCancel && selected.status !== "Completed" && selected.status !== "Cancelled"
                  ? `
                <div style="display:flex;gap:8px;">
                  <button type="button" class="btn btn-sm btn-soft btn-tactile" style="flex:1;" id="po-complete-btn">Mark Completed</button>
                  <button type="button" class="btn btn-sm btn-danger-soft btn-tactile" style="flex:1;" id="po-cancel-btn">Cancel Order</button>
                </div>
              `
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

  document.getElementById("po-new-order-btn")?.addEventListener("click", () => app.navigate("create-order"));
  document.getElementById("po-export-btn")?.addEventListener("click", () => {
    window.FoodFlowStore.exportCSV(
      "harvestcore-production-orders.csv",
      ["Order ID", "Product", "Quantity", "Produced", "Unit", "Status", "Line", "Start Date", "Leader", "Workers"],
      st.orders.map((o) => [o.id, o.product, o.qty, o.produced, o.unit, o.status, o.lineName, o.startDate, o.leader, (o.workers || []).join("; ")])
    );
    ui.toast("CSV Exported", `Downloaded ${st.orders.length} production orders.`, "success");
  });

  container.querySelectorAll("[data-po-filter]").forEach((b) => {
    b.addEventListener("click", () => {
      app.viewState.poFilter = b.dataset.poFilter;
      app.viewState.poPage = 1;
      app.renderView();
    });
  });

  container.querySelectorAll("[data-select-order]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      app.viewState.selectedOrderId = el.dataset.selectOrder;
      app.renderView();
    });
  });

  container.querySelectorAll("[data-po-page]").forEach((b) => {
    b.addEventListener("click", () => {
      app.viewState.poPage = Number(b.dataset.poPage);
      app.renderView();
    });
  });
  document.getElementById("po-prev")?.addEventListener("click", () => {
    app.viewState.poPage = Math.max(1, page - 1);
    app.renderView();
  });
  document.getElementById("po-next")?.addEventListener("click", () => {
    app.viewState.poPage = Math.min(totalPages, page + 1);
    app.renderView();
  });

  document.getElementById("po-view-line-btn")?.addEventListener("click", () => {
    if (selected) app.navigate("line-details", { lineId: selected.lineId });
  });

  document.getElementById("po-trace-qr-btn")?.addEventListener("click", () => {
    if (!selected) return;
    const matched = st.traceBatches.find((b) => b.orderId === selected.id) || st.traceBatches[0];
    app.navigate("traceability", { batchId: matched?.batchId });
  });

  document.getElementById("po-log-output-btn")?.addEventListener("click", () => {
    if (!selected) return;
    const remaining = Math.max(0, selected.qty - selected.produced);
    ui.openModal({
      title: `Log Production Output — ${selected.id}`,
      body: `
        <p style="margin:0 0 14px;color:var(--ff-text-secondary);">Recording shift output for <strong>${selected.product}</strong> as <strong>${window.FoodFlowStore.getUser()?.name}</strong>.</p>
        <div class="field-group">
          <label class="field-label">Produced Units to Add (${selected.unit}) · Remaining: ${remaining.toLocaleString()}</label>
          <input type="number" class="ff-input" id="log-qty-input" value="${Math.min(remaining, 1000)}" min="1" max="${remaining}" />
        </div>
      `,
      confirmLabel: "Record Output",
      onConfirm: () => {
        const val = Number(document.getElementById("log-qty-input")?.value || 0);
        if (val <= 0) return false;
        window.FoodFlowStore.logOrderOutput(selected.id, val);
        ui.toast("Output Recorded", `Added +${val.toLocaleString()} ${selected.unit} to ${selected.id}.`, "success");
        app.renderView();
        return true;
      }
    });
  });

  document.getElementById("po-complete-btn")?.addEventListener("click", () => {
    window.FoodFlowStore.updateOrderStatus(selected.id, "Completed");
    ui.toast("Order Completed", `${selected.id} marked as 100% completed.`, "success");
    app.renderView();
  });

  document.getElementById("po-cancel-btn")?.addEventListener("click", () => {
    window.FoodFlowStore.updateOrderStatus(selected.id, "Cancelled");
    ui.toast("Order Cancelled", `${selected.id} has been cancelled.`, "warning");
    app.renderView();
  });
};
