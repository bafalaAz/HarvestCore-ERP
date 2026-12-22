/* FoodFlow ERP — Complete Supporting ERP Modules (Raw Materials, Inventory, QC, BOM, Procurement, Sales, Finance, HR, Reports, Settings) */

window.FoodFlowViews = window.FoodFlowViews || {};

/* 1. Raw Materials */
window.FoodFlowViews["raw-materials"] = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const canRestock = window.FoodFlowStore.can("canRestock");
  const lowItems = st.rawMaterials.filter((m) => m.available < m.minStock);

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("raw")}</div>
          <div>
            <h1 class="page-title">Raw Materials</h1>
            <p class="page-subtitle">Ingredient lots, minimum stock thresholds, and supplier replenishment</p>
          </div>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary btn-tactile" id="rm-export-btn">${ui.icon("download")} Export CSV</button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card stagger-card" style="min-height:92px;"><div class="kpi-top"><div class="kpi-icon">${ui.icon("inventory")}</div><div class="kpi-meta"><div class="kpi-value tabular-nums">${st.rawMaterials.length}</div><div class="kpi-label">Active SKUs</div></div></div></div>
        <div class="kpi-card stagger-card" style="min-height:92px;"><div class="kpi-top"><div class="kpi-icon">${ui.icon("check")}</div><div class="kpi-meta"><div class="kpi-value tabular-nums">${st.rawMaterials.length - lowItems.length}</div><div class="kpi-label">Healthy Stock</div></div></div></div>
        <div class="kpi-card stagger-card" style="min-height:92px;"><div class="kpi-top"><div class="kpi-icon amber">${ui.icon("raw")}</div><div class="kpi-meta"><div class="kpi-value tabular-nums">${lowItems.length}</div><div class="kpi-label">Low Stock Alerts</div></div></div></div>
        <div class="kpi-card stagger-card" style="min-height:92px;"><div class="kpi-top"><div class="kpi-icon blue">${ui.icon("procurement")}</div><div class="kpi-meta"><div class="kpi-value tabular-nums">6</div><div class="kpi-label">Certified Suppliers</div></div></div></div>
      </div>

      <div class="ff-card stagger-card">
        <div class="table-wrap">
          <table class="ff-table">
            <thead>
              <tr><th>SKU</th><th>Material</th><th>Lot</th><th>Available</th><th>Min Level</th><th>Supplier</th><th>Expiry</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${st.rawMaterials
                .map((m) => {
                  const status = m.available >= m.minStock ? "Available" : m.available >= m.minStock * 0.5 ? "Low" : "Shortage";
                  return `
                    <tr>
                      <td class="tabular-nums" style="color:var(--ff-text-muted);">${m.sku}</td>
                      <td><strong>${m.name}</strong></td>
                      <td class="tabular-nums">${m.lot}</td>
                      <td class="tabular-nums"><strong>${m.available.toLocaleString()}</strong> ${m.unit}</td>
                      <td class="tabular-nums">${m.minStock.toLocaleString()} ${m.unit}</td>
                      <td>${m.supplier}</td>
                      <td>${m.expiry}</td>
                      <td>${ui.badge(status)}</td>
                      <td>
                        <button type="button" class="btn btn-sm btn-soft btn-tactile" data-restock="${m.id}" ${!canRestock ? "disabled" : ""}>+ Restock</button>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  document.getElementById("rm-export-btn")?.addEventListener("click", () => {
    window.FoodFlowStore.exportCSV(
      "harvestcore-raw-materials.csv",
      ["SKU", "Material", "Lot", "Available", "Min Stock", "Unit", "Supplier", "Expiry"],
      st.rawMaterials.map((m) => [m.sku, m.name, m.lot, m.available, m.minStock, m.unit, m.supplier, m.expiry])
    );
    ui.toast("Export Complete", "Raw materials inventory exported.", "success");
  });

  container.querySelectorAll("[data-restock]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rm = st.rawMaterials.find((r) => r.id === btn.dataset.restock);
      if (!rm) return;
      ui.openModal({
        title: `Restock ${rm.name}`,
        body: `
          <p style="margin:0 0 12px;color:var(--ff-text-secondary);">Current Stock: <strong>${rm.available.toLocaleString()} ${rm.unit}</strong> · Supplier: ${rm.supplier}</p>
          <div class="field-group">
            <label class="field-label">Quantity Received (${rm.unit})</label>
            <input type="number" class="ff-input" id="rm-add-qty" value="2000" min="100" step="100"/>
          </div>
        `,
        confirmLabel: "Add Stock",
        onConfirm: () => {
          const val = Number(document.getElementById("rm-add-qty").value) || 0;
          window.FoodFlowStore.restockMaterial(rm.id, val);
          ui.toast("Stock Replenished", `Added +${val.toLocaleString()} ${rm.unit} to ${rm.name}.`, "success");
          app.renderView();
          return true;
        }
      });
    });
  });
};

/* 2. Inventory & Finished Goods */
window.FoodFlowViews.inventory = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("inventory")}</div>
          <div>
            <h1 class="page-title">Inventory &amp; Finished Goods</h1>
            <p class="page-subtitle">Warehouse zones, batch traceability, and shelf-life tracking</p>
          </div>
        </div>
      </div>

      <div class="grid-2-1">
        <div class="ff-card stagger-card">
          <div class="card-header"><h2 class="card-title">Finished Goods Stock</h2></div>
          <div class="table-wrap">
            <table class="ff-table">
              <thead><tr><th>Product</th><th>Category</th><th>On Hand</th><th>Zone</th><th>Batch</th><th>Status</th></tr></thead>
              <tbody>
                ${st.products
                  .map((p, i) => {
                    const stock = 4200 + i * 2150;
                    const batch = `#B-45${82 + i}`;
                    const status = i === 2 ? "Low" : "Available";
                    return `
                      <tr>
                        <td>
                          <div style="display:flex;align-items:center;gap:10px;">
                            <img src="${p.image}" alt="${p.name}" class="thumb-img" style="width:42px;height:30px;"/>
                            <strong>${p.name}</strong>
                          </div>
                        </td>
                        <td>${p.category}</td>
                        <td class="tabular-nums"><strong>${stock.toLocaleString()}</strong> ${p.unit}</td>
                        <td>Bay ${String.fromCharCode(65 + (i % 4))}-${i + 1}</td>
                        <td class="tabular-nums">${batch}</td>
                        <td>${ui.badge(status)}</td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        </div>

        <div class="ff-card stagger-card" style="display:flex;flex-direction:column;align-items:center;gap:16px;">
          <div class="card-header" style="width:100%;"><h2 class="card-title">Warehouse Utilization</h2></div>
          ${charts.donut({
            centerValue: "78%",
            centerLabel: "In Stock",
            size: 160,
            segments: [
              { label: "In Stock", value: 78, color: "#1E5631" },
              { label: "Low Stock", value: 12, color: "#8AD4A2" },
              { label: "Reserved", value: 10, color: "#E59500" }
            ]
          })}
          <div style="width:100%;">
            <div class="kv-row"><span>Ambient Warehouse A</span><strong>84% Full</strong></div>
            <div class="kv-row"><span>Cold Vault 1 (Dairy · 3°C)</span><strong>71% Full</strong></div>
            <div class="kv-row"><span>Dispatch Staging Bay</span><strong>Ready · 4 Trucks</strong></div>
          </div>
        </div>
      </div>
    </div>
  `;
  ui.attachTooltips(container);
};

/* 3. Quality Control */
window.FoodFlowViews["quality-control"] = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const canApprove = window.FoodFlowStore.can("canApproveQC");

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("qc")}</div>
          <div>
            <h1 class="page-title">Quality Control</h1>
            <p class="page-subtitle">Food safety HACCP lab inspections, batch releases, and sample testing</p>
          </div>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary btn-tactile" id="qc-haccp-pdf-btn">${ui.icon("bom")} Printable HACCP Report</button>
          <button type="button" class="btn btn-primary btn-tactile" id="qc-new-btn">${ui.icon("plus")} Log Lab Sample</button>
        </div>
      </div>

      <div class="ff-card stagger-card">
        <div class="table-wrap">
          <table class="ff-table">
            <thead><tr><th>QC ID</th><th>Batch</th><th>Product</th><th>Line</th><th>pH / Temp</th><th>Microbiology</th><th>Inspector</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${st.qcInspections
                .map(
                  (q) => `
                <tr>
                  <td class="tabular-nums"><strong>${q.id}</strong></td>
                  <td class="tabular-nums">${q.batch}</td>
                  <td>${q.product}</td>
                  <td>${q.line}</td>
                  <td class="tabular-nums">${q.ph} · ${q.temp}</td>
                  <td>${q.micro}</td>
                  <td>${q.inspector}</td>
                  <td>${ui.badge(q.status)}</td>
                  <td>
                    ${
                      q.status === "Pending" && canApprove
                        ? `<div style="display:flex;gap:5px;">
                            <button type="button" class="btn btn-sm btn-primary btn-tactile" data-qc-approve="${q.id}">Approve</button>
                            <button type="button" class="btn btn-sm btn-danger-soft btn-tactile" data-qc-reject="${q.id}">Hold</button>
                          </div>`
                        : `<span style="font-size:12px;color:var(--ff-text-muted);">${q.approver}</span>`
                    }
                  </td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll("[data-qc-approve]").forEach((b) => {
    b.addEventListener("click", () => {
      window.FoodFlowStore.updateQCStatus(b.dataset.qcApprove, "Approved");
      ui.toast("Batch Released", "Quality inspection approved for dispatch.", "success");
      app.renderView();
    });
  });

  container.querySelectorAll("[data-qc-reject]").forEach((b) => {
    b.addEventListener("click", () => {
      window.FoodFlowStore.updateQCStatus(b.dataset.qcReject, "Rejected");
      ui.toast("Batch Placed on Hold", "Supervisor notified for corrective action.", "warning");
      app.renderView();
    });
  });

  document.getElementById("qc-haccp-pdf-btn")?.addEventListener("click", () => ui.openHACCPReportModal());

  document.getElementById("qc-new-btn")?.addEventListener("click", () => {
    ui.openModal({
      title: "Log HACCP Quality Inspection Sample",
      body: `
        <div class="form-grid-2" style="margin-bottom:12px;">
          <div class="field-group">
            <label class="field-label">Product</label>
            <select class="ff-select" id="qc-prod">${st.products.map((p) => `<option>${p.name}</option>`).join("")}</select>
          </div>
          <div class="field-group">
            <label class="field-label">Line</label>
            <select class="ff-select" id="qc-line">${st.lines.map((l) => `<option>${l.name}</option>`).join("")}</select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="field-group"><label class="field-label">pH Reading</label><input class="ff-input" id="qc-ph" value="3.85"/></div>
          <div class="field-group"><label class="field-label">Core Temperature</label><input class="ff-input" id="qc-temp" value="4.2°C"/></div>
        </div>
      `,
      confirmLabel: "Submit Sample",
      onConfirm: () => {
        window.FoodFlowStore.addQCInspection({
          product: document.getElementById("qc-prod").value,
          line: document.getElementById("qc-line").value,
          ph: document.getElementById("qc-ph").value,
          temp: document.getElementById("qc-temp").value
        });
        ui.toast("Sample Logged", "Lab test recorded in HACCP batch ledger.", "success");
        app.renderView();
        return true;
      }
    });
  });
};

/* 4. Recipes & BOM */
window.FoodFlowViews["recipes-bom"] = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const canCreate = window.FoodFlowStore.can("canCreateOrder");

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("bom")}</div>
          <div>
            <h1 class="page-title">Recipes &amp; Bill of Materials (BOM)</h1>
            <p class="page-subtitle">Standardized manufacturing formulas per 1,000 finished units</p>
          </div>
        </div>
      </div>

      <div class="grid-1-1">
        ${st.products
          .map(
            (p) => `
          <div class="ff-card ff-card-hover stagger-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;">
              <div style="display:flex;align-items:center;gap:12px;">
                <img src="${p.image}" alt="${p.name}" class="thumb-img"/>
                <div>
                  <div style="font-weight:800;font-size:15px;">${p.name}</div>
                  <div style="font-size:12px;color:var(--ff-text-muted);">${p.category} · Output: ${p.ratePerHour.toLocaleString()} ${p.unit}/hr · Cost: $${p.unitCost.toFixed(2)}</div>
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-primary btn-tactile" data-order-recipe="${p.name}" ${!canCreate ? "disabled" : ""}>Plan Batch</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${p.bomPer1000
                .map((b) => {
                  const rm = st.rawMaterials.find((r) => r.id === b.materialId);
                  return `<div class="kv-row"><span>${rm ? rm.name : b.materialId}</span><strong class="tabular-nums">${b.qty.toLocaleString()} ${rm ? rm.unit : ""} / 1,000 ${p.unit}</strong></div>`;
                })
                .join("")}
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `;

  container.querySelectorAll("[data-order-recipe]").forEach((b) => {
    b.addEventListener("click", () => app.navigate("create-order", { productName: b.dataset.orderRecipe }));
  });
};

/* 5. Procurement */
window.FoodFlowViews.procurement = function (container) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("procurement")}</div>
          <div><h1 class="page-title">Procurement &amp; Suppliers</h1><p class="page-subtitle">Inbound purchase orders and vendor delivery tracking</p></div>
        </div>
      </div>
      <div class="ff-card stagger-card">
        <div class="table-wrap">
          <table class="ff-table">
            <thead><tr><th>PO Number</th><th>Supplier</th><th>Materials</th><th>Amount</th><th>ETA</th><th>Buyer</th><th>Status</th></tr></thead>
            <tbody>
              ${st.procurement.map((p) => `<tr><td><strong class="tabular-nums">${p.id}</strong></td><td>${p.supplier}</td><td>${p.item}</td><td class="tabular-nums"><strong>${p.total}</strong></td><td>${p.eta}</td><td>${p.buyer}</td><td>${ui.badge(p.status)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
};

/* 6. Sales */
window.FoodFlowViews.sales = function (container) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("sales")}</div>
          <div><h1 class="page-title">Sales &amp; Dispatch</h1><p class="page-subtitle">Retail customer orders linked directly to factory schedules</p></div>
        </div>
      </div>
      <div class="ff-card stagger-card">
        <div class="table-wrap">
          <table class="ff-table">
            <thead><tr><th>Sales Order</th><th>Customer</th><th>Items</th><th>Value</th><th>Delivery</th><th>Status</th></tr></thead>
            <tbody>
              ${st.salesOrders.map((s) => `<tr><td><strong class="tabular-nums">${s.id}</strong></td><td>${s.customer}</td><td>${s.items}</td><td class="tabular-nums"><strong>${s.revenue}</strong></td><td>${s.delivery}</td><td>${ui.badge(s.status)}</td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
};

/* 7. Finance */
window.FoodFlowViews.finance = function (container) {
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;
  const canView = window.FoodFlowStore.can("canViewFinance");

  if (!canView) {
    container.innerHTML = `
      <div class="view-animate">
        <div class="ff-card" style="text-align:center;padding:56px 24px;max-width:560px;margin:32px auto;">
          <div class="page-title-icon" style="margin:0 auto 14px;background:var(--ff-warning-bg);color:var(--ff-warning);">${ui.icon("finance")}</div>
          <h2 style="margin:0 0 8px;">Executive Financial Access Required</h2>
          <p style="margin:0;color:var(--ff-text-secondary);">Financial cost-per-batch &amp; revenue ledgers are restricted to <strong>Manager (Jamil Walai)</strong> and <strong>Supervisor (Mary Luong)</strong>. Switch accounts via the top-right profile menu to review this module.</p>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("finance")}</div>
          <div><h1 class="page-title">Finance &amp; Production Costing</h1><p class="page-subtitle">COGS, gross margins, and monthly plant revenue</p></div>
        </div>
      </div>
      <div class="kpi-grid">
        <div class="kpi-card stagger-card"><div class="kpi-top"><div class="kpi-icon">${ui.icon("finance")}</div><div class="kpi-meta"><div class="kpi-label">Monthly Revenue</div><div class="kpi-value tabular-nums">$428,900</div><div class="kpi-delta up">↑ 11.4% vs Nov</div></div></div>${charts.sparkline([310, 340, 360, 385, 405, 428], "#2F8E4E")}</div>
        <div class="kpi-card stagger-card"><div class="kpi-top"><div class="kpi-icon">${ui.icon("inventory")}</div><div class="kpi-meta"><div class="kpi-label">Production COGS</div><div class="kpi-value tabular-nums">$234,120</div><div class="kpi-delta up">↓ 2.1% unit cost</div></div></div>${charts.sparkline([248, 244, 240, 238, 236, 234], "#2F8E4E")}</div>
        <div class="kpi-card stagger-card"><div class="kpi-top"><div class="kpi-icon">${ui.icon("reports")}</div><div class="kpi-meta"><div class="kpi-label">Gross Margin</div><div class="kpi-value tabular-nums">45.4%</div><div class="kpi-delta up">↑ +1.8%</div></div></div>${charts.sparkline([41, 42, 43.2, 44, 44.8, 45.4], "#2F8E4E")}</div>
        <div class="kpi-card stagger-card"><div class="kpi-top"><div class="kpi-icon blue">${ui.icon("check")}</div><div class="kpi-meta"><div class="kpi-label">Unit Cost / Bottle</div><div class="kpi-value tabular-nums">$0.72</div><div class="kpi-delta up">On Budget</div></div></div>${charts.sparkline([0.78, 0.76, 0.75, 0.74, 0.73, 0.72], "#2B7DE9")}</div>
      </div>
      <div class="ff-card stagger-card">
        <div class="card-header"><h2 class="card-title">Revenue vs Manufacturing Cost (USD)</h2></div>
        ${charts.lineTrend({
          labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
          unit: "USD",
          height: 210,
          series: [
            { name: "Revenue", color: "#1E5631", values: [338000, 356000, 374000, 392000, 409000, 428900] },
            { name: "COGS", color: "#E59500", values: [195000, 204000, 212000, 221000, 229000, 234120], dashed: true }
          ]
        })}
      </div>
    </div>
  `;
  ui.attachTooltips(container);
};

/* 8. Human Resources — ALL 9 REQUESTED TEAM MEMBERS + LIVE USER MANAGEMENT */
window.FoodFlowViews.hr = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const canManage = window.FoodFlowStore.can("canManageUsers");
  const curUser = window.FoodFlowStore.getUser();

  const roleCounts = {
    Manager: st.users.filter((u) => u.role === "Manager").length,
    Supervisor: st.users.filter((u) => u.role === "Supervisor").length,
    Leader: st.users.filter((u) => u.role === "Leader").length,
    Worker: st.users.filter((u) => u.role === "Worker").length
  };

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("hr")}</div>
          <div>
            <h1 class="page-title">Human Resources &amp; Plant Workforce</h1>
            <p class="page-subtitle">Role hierarchy, shift rosters, login credentials, and operator efficiency</p>
          </div>
        </div>
        <div class="page-actions">
          ${canManage ? `<button type="button" class="btn btn-primary btn-tactile" id="hr-add-user-btn">${ui.icon("plus")} Add Team Member</button>` : `<span class="role-pill role-${curUser?.role.toLowerCase()}">${curUser?.role} View</span>`}
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card stagger-card" style="min-height:90px;"><div class="kpi-top"><div class="kpi-icon">${ui.icon("hr")}</div><div class="kpi-meta"><div class="kpi-value tabular-nums">${roleCounts.Manager}</div><div class="kpi-label">Manager (Jamil Walai)</div></div></div></div>
        <div class="kpi-card stagger-card" style="min-height:90px;"><div class="kpi-top"><div class="kpi-icon blue">${ui.icon("qc")}</div><div class="kpi-meta"><div class="kpi-value tabular-nums">${roleCounts.Supervisor}</div><div class="kpi-label">Supervisor (Mary Luong)</div></div></div></div>
        <div class="kpi-card stagger-card" style="min-height:90px;"><div class="kpi-top"><div class="kpi-icon" style="background:var(--role-leader-bg);color:var(--role-leader-text);">${ui.icon("pulse")}</div><div class="kpi-meta"><div class="kpi-value tabular-nums">${roleCounts.Leader}</div><div class="kpi-label">Leader (Millagros Correa)</div></div></div></div>
        <div class="kpi-card stagger-card" style="min-height:90px;"><div class="kpi-top"><div class="kpi-icon amber">${ui.icon("factory")}</div><div class="kpi-meta"><div class="kpi-value tabular-nums">${roleCounts.Worker}</div><div class="kpi-label">Floor Workers</div></div></div></div>
      </div>

      <div class="ff-card stagger-card">
        <div class="card-header">
          <h2 class="card-title">Active Personnel Directory (${st.users.length} Users)</h2>
          <span style="font-size:12px;color:var(--ff-text-muted);">All users can authenticate with their Username + Password</span>
        </div>
        <div class="table-wrap">
          <table class="ff-table">
            <thead>
              <tr><th>Employee</th><th>Role</th><th>Username / ID</th><th>Assigned Line</th><th>Shift</th><th>Efficiency</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${st.users
                .map(
                  (u) => `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:10px;">
                      <span class="avatar-circle avatar-sm" style="background:${u.avatarBg}">${u.initials}</span>
                      <div>
                        <div style="font-weight:700;">${u.name} ${curUser?.id === u.id ? '<span style="font-size:10.5px;color:var(--ff-forest-700);font-weight:800;">(You)</span>' : ""}</div>
                        <div style="font-size:11.5px;color:var(--ff-text-muted);">${u.title}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="role-pill role-${u.role.toLowerCase()}">${u.role}</span></td>
                  <td style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;">${u.username}<br/><span style="color:var(--ff-text-muted);">${u.employeeId}</span></td>
                  <td><strong>${u.assignedLine}</strong></td>
                  <td style="font-size:12.5px;color:var(--ff-text-secondary);">${u.shift}</td>
                  <td class="tabular-nums"><strong>${u.efficiency}%</strong></td>
                  <td>${ui.badge(u.status)}</td>
                  <td>
                    <div style="display:flex;gap:6px;">
                      <button type="button" class="btn btn-sm btn-secondary btn-tactile" data-impersonate="${u.id}">Switch</button>
                      ${canManage ? `<button type="button" class="btn btn-sm btn-soft btn-tactile" data-edit-user="${u.id}">Edit</button>` : ""}
                    </div>
                  </td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  container.querySelectorAll("[data-impersonate]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = st.users.find((u) => u.id === btn.dataset.impersonate);
      if (!target) return;
      window.FoodFlowStore.setSession(target, true);
      ui.toast("Account Switched", `Now testing HarvestCore ERP as ${target.name} (${target.role}).`, "info");
      app.renderShell();
    });
  });

  container.querySelectorAll("[data-edit-user]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = st.users.find((u) => u.id === btn.dataset.editUser);
      if (!target) return;
      ui.openModal({
        title: `Edit Role & Assignment — ${target.name}`,
        body: `
          <div class="field-group" style="margin-bottom:12px;">
            <label class="field-label">Role</label>
            <select class="ff-select" id="eu-role">
              ${["Manager", "Supervisor", "Leader", "Worker"].map((r) => `<option ${target.role === r ? "selected" : ""}>${r}</option>`).join("")}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">Assigned Production Line</label>
            <select class="ff-select" id="eu-line">
              ${["All Lines", "Line 1 – Line 4", "Line 1 – Beverage", "Line 2 – Dairy", "Line 3 – Bakery", "Line 4 – Snacks"].map((l) => `<option ${target.assignedLine === l ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </div>
        `,
        confirmLabel: "Save Changes",
        onConfirm: () => {
          window.FoodFlowStore.updateUserRole(target.id, document.getElementById("eu-role").value, document.getElementById("eu-line").value);
          ui.toast("Staff Updated", `${target.name}'s permissions & line assignment saved.`, "success");
          app.renderView();
          return true;
        }
      });
    });
  });

  document.getElementById("hr-add-user-btn")?.addEventListener("click", () => {
    ui.openModal({
      title: "Add New HarvestCore Team Member",
      body: `
        <div class="form-grid-2" style="margin-bottom:12px;">
          <div class="field-group"><label class="field-label">Full Name</label><input class="ff-input" id="nu-name" placeholder="e.g., Elena Santos"/></div>
          <div class="field-group"><label class="field-label">Username</label><input class="ff-input" id="nu-user" placeholder="e.g., elena.santos"/></div>
        </div>
        <div class="form-grid-2" style="margin-bottom:12px;">
          <div class="field-group"><label class="field-label">Role</label><select class="ff-select" id="nu-role"><option>Worker</option><option>Leader</option><option>Supervisor</option><option>Manager</option></select></div>
          <div class="field-group"><label class="field-label">Password</label><input class="ff-input" id="nu-pass" value="Worker@2026"/></div>
        </div>
        <div class="field-group"><label class="field-label">Assigned Line</label><select class="ff-select" id="nu-line"><option>Line 1 – Beverage</option><option>Line 2 – Dairy</option><option>Line 3 – Bakery</option><option>Line 4 – Snacks</option></select></div>
      `,
      confirmLabel: "Create Account",
      onConfirm: () => {
        const name = document.getElementById("nu-name").value.trim();
        const username = document.getElementById("nu-user").value.trim();
        if (!name || !username) {
          ui.toast("Missing Fields", "Enter both full name and username.", "warning");
          return false;
        }
        window.FoodFlowStore.addUser({
          name,
          username,
          role: document.getElementById("nu-role").value,
          password: document.getElementById("nu-pass").value,
          assignedLine: document.getElementById("nu-line").value
        });
        ui.toast("User Created", `${name} can now log in with username "${username}".`, "success");
        app.renderView();
        return true;
      }
    });
  });
};

/* 9. Reports & Exports */
window.FoodFlowViews.reports = function (container) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("reports")}</div>
          <div><h1 class="page-title">Reports &amp; Analytics Exports</h1><p class="page-subtitle">Generate audit-ready CSV &amp; printable executive reports</p></div>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary btn-tactile" id="rep-haccp-btn">${ui.icon("qc")} FDA / HACCP Shift Report</button>
          <button type="button" class="btn btn-primary btn-tactile" id="rep-print-btn">Print Executive Summary</button>
        </div>
      </div>

      <div class="grid-3">
        <div class="ff-card ff-card-hover stagger-card">
          <h3 style="margin:0 0 6px;">Production Orders Ledger</h3>
          <p style="margin:0 0 14px;color:var(--ff-text-secondary);font-size:13px;">All ${st.orders.length} production orders, completion %, quantities, assigned leaders &amp; floor workers.</p>
          <button type="button" class="btn btn-soft btn-tactile" id="rep-csv-orders" style="width:100%;">${ui.icon("download")} Download Orders CSV</button>
        </div>
        <div class="ff-card ff-card-hover stagger-card">
          <h3 style="margin:0 0 6px;">Raw Materials &amp; Stock Audit</h3>
          <p style="margin:0 0 14px;color:var(--ff-text-secondary);font-size:13px;">${st.rawMaterials.length} raw material lots, current balances, suppliers, and expiry dates.</p>
          <button type="button" class="btn btn-soft btn-tactile" id="rep-csv-raw" style="width:100%;">${ui.icon("download")} Download Materials CSV</button>
        </div>
        <div class="ff-card ff-card-hover stagger-card">
          <h3 style="margin:0 0 6px;">Workforce &amp; Shift Roster</h3>
          <p style="margin:0 0 14px;color:var(--ff-text-secondary);font-size:13px;">All ${st.users.length} plant staff (Jamil Walai, Mary Luong, Millagros Correa &amp; 6 operators) with OEE metrics.</p>
          <button type="button" class="btn btn-soft btn-tactile" id="rep-csv-hr" style="width:100%;">${ui.icon("download")} Download Team CSV</button>
        </div>
      </div>

      <div class="ff-card stagger-card">
        <div class="card-header"><h2 class="card-title">Live Plant Audit Trail</h2></div>
        <div class="timeline-list">
          ${st.auditLog.slice(0, 10).map((a) => `
            <div class="timeline-item">
              <span class="timeline-dot" style="background:var(--ff-forest-700);"></span>
              <span class="timeline-time tabular-nums">${a.time}</span>
              <div><strong>${a.user}</strong> <span class="role-pill role-${a.role.toLowerCase()}" style="margin:0 6px;">${a.role}</span> <span style="color:var(--ff-text-secondary);">${a.action}</span></div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `;

  document.getElementById("rep-haccp-btn")?.addEventListener("click", () => ui.openHACCPReportModal());
  document.getElementById("rep-print-btn")?.addEventListener("click", () => window.print());
  document.getElementById("rep-csv-orders")?.addEventListener("click", () => {
    window.FoodFlowStore.exportCSV("harvestcore-orders-report.csv", ["ID", "Product", "Qty", "Produced", "Status", "Line", "Leader", "Workers"], st.orders.map((o) => [o.id, o.product, o.qty, o.produced, o.status, o.lineName, o.leader, (o.workers || []).join("; ")]));
    ui.toast("Downloaded", "Production orders CSV saved.", "success");
  });
  document.getElementById("rep-csv-raw")?.addEventListener("click", () => {
    window.FoodFlowStore.exportCSV("harvestcore-materials-report.csv", ["SKU", "Name", "Available", "Min", "Unit", "Supplier"], st.rawMaterials.map((m) => [m.sku, m.name, m.available, m.minStock, m.unit, m.supplier]));
    ui.toast("Downloaded", "Materials CSV saved.", "success");
  });
  document.getElementById("rep-csv-hr")?.addEventListener("click", () => {
    window.FoodFlowStore.exportCSV("harvestcore-workforce-report.csv", ["Name", "Role", "Username", "Employee ID", "Line", "Shift", "Efficiency %"], st.users.map((u) => [u.name, u.role, u.username, u.employeeId, u.assignedLine, u.shift, u.efficiency]));
    ui.toast("Downloaded", "Workforce roster CSV saved.", "success");
  });
};

/* 10. Settings, Multi-Device Real-Time Cloud Sync & Cross-Platform Hub */
window.FoodFlowViews.settings = function (container, app) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;
  const charts = window.FoodFlowCharts;
  const user = window.FoodFlowStore.getUser();
  const perms = window.FoodFlowStore.getPermissions();
  const isLiveSync = !!window.__FOODFLOW_BACKEND_AVAILABLE__;
  const srvInfo = window.__HARVESTCORE_SERVER_INFO__ || {};
  const customSyncUrl = localStorage.getItem("harvestcore_sync_endpoint_v1") || "";
  const phoneUrl = customSyncUrl || srvInfo.lanUrl || window.location.origin;

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("settings")}</div>
          <div><h1 class="page-title">Settings &amp; Cross-Platform Deployment</h1><p class="page-subtitle">Workspace configuration, real-time multi-device sync, and apps for macOS, Windows, Linux, Android, iPhone &amp; Web</p></div>
        </div>
      </div>

      <div class="grid-1-1">
        <div class="ff-card stagger-card">
          <div class="card-header"><h2 class="card-title">System Preferences</h2></div>
          <div class="kv-row">
            <span>Interface Theme</span>
            <div class="segmented-control">
              <button type="button" class="segmented-btn ${st.theme === "light" ? "active" : ""}" id="set-theme-light">HarvestCore Light</button>
              <button type="button" class="segmented-btn ${st.theme === "dark" ? "active" : ""}" id="set-theme-dark">Night Shift Dark</button>
            </div>
          </div>
          <div class="kv-row">
            <span>Display Language</span>
            <select class="ff-select" id="set-lang-select" style="width:140px;height:34px;padding:0 10px;">
              <option value="en" ${st.language === "en" ? "selected" : ""}>English</option>
              <option value="es" ${st.language === "es" ? "selected" : ""}>Español</option>
              <option value="fr" ${st.language === "fr" ? "selected" : ""}>Français</option>
            </select>
          </div>
          <div class="kv-row">
            <span>Live Telemetry Stream (3.5s pulse)</span>
            <label class="login-checkbox"><input type="checkbox" id="set-live-cb" ${st.liveTelemetry ? "checked" : ""}/> <span>${st.liveTelemetry ? "Enabled" : "Paused"}</span></label>
          </div>
          <div class="kv-row">
            <span>Active Session Role</span>
            <span><strong>${user?.name}</strong> <span class="role-pill role-${user?.role.toLowerCase()}" style="margin-left:6px;">${user?.role}</span></span>
          </div>
          <div class="kv-row">
            <span>Role Capabilities</span>
            <span style="font-size:12px;color:var(--ff-text-secondary);text-align:right;">${perms.description}</span>
          </div>
          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-tactile" id="set-install-pwa-btn">${ui.icon("download")} Install App on This Device</button>
            <button type="button" class="btn btn-danger-soft btn-tactile" id="set-reset-btn">Reset Demo Data</button>
          </div>
        </div>

        <!-- Real-Time Cloud / LAN Multi-Device Sync & Connect Phone QR -->
        <div class="ff-card stagger-card">
          <div class="card-header">
            <h2 class="card-title">${ui.icon("pulse")} Real-Time Multi-Device Sync</h2>
            ${ui.badge(isLiveSync ? "Running" : "Planned")}
          </div>
          <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:14px;">
            <div>
              ${charts.qrSvg(phoneUrl, 108)}
            </div>
            <div style="flex:1;min-width:190px;">
              <div style="font-weight:800;font-size:14px;margin-bottom:4px;">${isLiveSync ? "Live SSE Sync Connected" : "Local Offline Engine Active"}</div>
              <div style="font-size:12.5px;color:var(--ff-text-secondary);line-height:1.5;">
                ${
                  isLiveSync
                    ? "Edits by Jamil Walai, Mary Luong, Millagros Correa &amp; floor workers sync live across all connected phones and computers via Server-Sent Events."
                    : "Running standalone in browser storage. Connect a LAN or Cloud Sync URL below to share live edits across all devices."
                }
              </div>
              <div style="margin-top:8px;font-family:monospace;font-size:11.5px;color:var(--ff-forest-700);word-break:break-all;">${phoneUrl}</div>
            </div>
          </div>

          <div class="field-group" style="margin-bottom:10px;">
            <label class="field-label">Cloud / LAN Sync Endpoint (Render, Railway, Fly.io, or Wi-Fi IP)</label>
            <div style="display:flex;gap:8px;">
              <input class="ff-input" id="set-sync-url" value="${customSyncUrl}" placeholder="e.g., https://harvestcore-erp.onrender.com or http://192.168.1.25:8788"/>
              <button type="button" class="btn btn-primary btn-tactile" id="set-save-sync-btn">Connect</button>
            </div>
          </div>

          <div class="kv-row"><span>macOS · Windows · Linux</span><strong>HarvestCore ERP.app · .vbs/.exe · .desktop/.AppImage</strong></div>
          <div class="kv-row"><span>iPhone · Android · Web</span><strong>PWA Home Screen · Capacitor .ipa/.apk · Vercel/Pages</strong></div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("set-save-sync-btn")?.addEventListener("click", () => {
    const val = document.getElementById("set-sync-url").value.trim();
    window.FoodFlowStore.setSyncBaseUrl(val);
    ui.toast("Sync Endpoint Updated", val ? `Connecting live stream to ${val}...` : "Reverted to default same-origin sync.", "info");
    setTimeout(() => app.renderView(), 600);
  });

  document.getElementById("set-theme-light")?.addEventListener("click", () => {
    window.FoodFlowStore.setTheme("light");
    app.renderView();
  });
  document.getElementById("set-theme-dark")?.addEventListener("click", () => {
    window.FoodFlowStore.setTheme("dark");
    app.renderView();
  });
  document.getElementById("set-lang-select")?.addEventListener("change", (e) => {
    window.FoodFlowStore.setLanguage(e.target.value);
    app.renderShell();
  });
  document.getElementById("set-live-cb")?.addEventListener("change", (e) => {
    window.FoodFlowStore.toggleTelemetry(e.target.checked);
    ui.toast("Telemetry Updated", e.target.checked ? "Live line simulation resumed." : "Live updates paused.", "info");
    app.renderView();
  });
  document.getElementById("set-reset-btn")?.addEventListener("click", () => {
    window.FoodFlowStore.resetDemoData();
    ui.toast("Data Restored", "All sample orders, stock levels, and lines reset to defaults.", "info");
    app.renderShell();
  });
  document.getElementById("set-install-pwa-btn")?.addEventListener("click", () => {
    if (window.__DEFERRED_PWA_PROMPT__) {
      window.__DEFERRED_PWA_PROMPT__.prompt();
    } else {
      ui.toast("Install Guide", "On iPhone Safari tap Share → Add to Home Screen. On Android/Chrome click Install App in the address bar.", "info");
    }
  });
};
