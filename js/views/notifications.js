/* FoodFlow ERP — Screen 3: Notifications Master-Detail Center */

window.FoodFlowViews = window.FoodFlowViews || {};

window.FoodFlowViews.notifications = function (container, app, params = {}) {
  const st = window.FoodFlowStore.getState();
  const ui = window.FoodFlowUI;

  let activeFilter = app.viewState.notifFilter || "All";
  let searchQuery = app.viewState.notifSearch || "";
  let selectedId = params.selectedNotifId || app.viewState.selectedNotifId || st.notifications[0]?.id;

  const unreadCount = st.notifications.filter((n) => n.unread).length;
  const tabs = [
    { key: "All", label: "All" },
    { key: "Unread", label: `Unread (${unreadCount})` },
    { key: "Production", label: "Production" },
    { key: "Inventory", label: "Inventory" },
    { key: "Quality", label: "Quality" },
    { key: "Procurement", label: "Procurement" },
    { key: "Sales", label: "Sales" }
  ];

  function filteredList() {
    return st.notifications.filter((n) => {
      if (activeFilter === "Unread" && !n.unread) return false;
      if (activeFilter !== "All" && activeFilter !== "Unread" && n.category !== activeFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          (n.product || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }

  const list = filteredList();
  const selected = list.find((n) => n.id === selectedId) || list[0] || st.notifications[0];
  if (selected) app.viewState.selectedNotifId = selected.id;

  function toneColors(type) {
    if (type === "warning") return { bg: "var(--ff-warning-bg)", col: "var(--ff-warning)" };
    if (type === "danger") return { bg: "var(--ff-danger-bg)", col: "var(--ff-danger)" };
    if (type === "info") return { bg: "var(--ff-info-bg)", col: "var(--ff-info)" };
    return { bg: "var(--ff-success-bg)", col: "var(--ff-success)" };
  }

  container.innerHTML = `
    <div class="view-animate">
      <div class="page-header">
        <div class="page-title-group">
          <div class="page-title-icon">${ui.icon("bell")}</div>
          <div>
            <h1 class="page-title">Notifications</h1>
            <p class="page-subtitle">Stay updated with the latest events and alerts</p>
          </div>
        </div>
        <div class="page-actions">
          <button type="button" class="btn btn-secondary btn-tactile" id="mark-all-read-btn">${ui.icon("check")} Mark All as Read</button>
          <button type="button" class="btn btn-secondary btn-tactile" id="notif-settings-btn">${ui.icon("settings")} Notification Settings</button>
        </div>
      </div>

      <div class="filter-pills-bar">
        <div class="filter-pills">
          ${tabs
            .map(
              (tb) => `<button type="button" class="filter-pill ${activeFilter === tb.key ? "active" : ""}" data-nf-tab="${tb.key}">${tb.label}</button>`
            )
            .join("")}
        </div>
        <div style="position:relative;min-width:220px;">
          <input class="ff-input" id="notif-search-input" value="${searchQuery}" placeholder="Search notifications..." style="height:36px;padding-left:34px;" />
          <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--ff-text-muted);">${ui.icon("search")}</span>
        </div>
      </div>

      <div class="grid-1-1" style="align-items:start;">
        <!-- Left Master List -->
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${
            list.length
              ? list
                  .map((n) => {
                    const tc = toneColors(n.type);
                    const isActive = selected && n.id === selected.id;
                    return `
                      <div class="notif-item ${isActive ? "active" : ""}" data-select-notif="${n.id}">
                        <div style="display:flex;align-items:center;gap:12px;min-width:0;">
                          <div class="alert-icon-circle" style="background:${tc.bg};color:${tc.col};">
                            ${n.type === "success" ? ui.icon("check") : ui.icon("raw")}
                          </div>
                          <div style="min-width:0;">
                            <div style="font-weight:700;font-size:13.5px;color:var(--ff-text-primary);">${n.title}</div>
                            <div style="font-size:12.5px;color:var(--ff-text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${n.summary}</div>
                          </div>
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                          <span style="font-size:11.5px;color:var(--ff-text-muted);font-weight:600;">${n.timeAgo}</span>
                          ${n.unread ? `<span style="width:8px;height:8px;border-radius:50%;background:${tc.col};"></span>` : ""}
                          <span style="color:var(--ff-text-muted);">›</span>
                        </div>
                      </div>
                    `;
                  })
                  .join("")
              : `<div class="ff-card" style="text-align:center;padding:42px;color:var(--ff-text-muted);">No notifications match this filter.</div>`
          }
        </div>

        <!-- Right Detail Inspector Pane (exact match to Screen 3) -->
        ${
          selected
            ? (() => {
                const tc = toneColors(selected.type);
                return `
                  <div class="ff-card slide-panel-animate">
                    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px;">
                      <div style="display:flex;align-items:center;gap:12px;">
                        <div class="alert-icon-circle" style="background:${tc.bg};color:${tc.col};width:40px;height:40px;">
                          ${selected.type === "success" ? ui.icon("check") : ui.icon("raw")}
                        </div>
                        <div>
                          <h2 style="margin:0;font-size:17px;font-weight:800;">${selected.title}</h2>
                          <div style="font-size:12.5px;color:var(--ff-text-secondary);margin-top:2px;">${selected.summary}</div>
                        </div>
                      </div>
                      <span style="font-size:12px;color:var(--ff-text-muted);font-weight:600;white-space:nowrap;">${selected.timeAgo}</span>
                    </div>

                    <img src="${selected.image || "assets/images/line-beverage.jpg"}" alt="${selected.product}" class="detail-photo" style="height:190px;margin-bottom:16px;"/>

                    <div style="font-weight:800;font-size:13.5px;margin-bottom:8px;display:flex;align-items:center;gap:7px;">
                      ${ui.icon("bom")} <span>Details</span>
                    </div>

                    <div class="kv-row"><span>Reference / Order:</span><strong>${selected.displayOrderId || selected.orderId}</strong></div>
                    <div class="kv-row"><span>Product:</span><strong>${selected.product}</strong></div>
                    <div class="kv-row"><span>Quantity:</span><strong>${selected.quantity}</strong></div>
                    <div class="kv-row"><span>Timestamp:</span><strong>${selected.completionTime}</strong></div>
                    <div class="kv-row"><span>Production Line:</span><strong>${selected.line}</strong></div>
                    <div class="kv-row"><span>Supervisor / Crew:</span><strong>${selected.supervisor} · ${selected.operator}</strong></div>

                    <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
                      <button type="button" class="btn btn-primary btn-tactile" id="notif-view-order-btn">
                        ${ui.icon("eye")} View Production Order
                      </button>
                    </div>
                  </div>
                `;
              })()
            : ""
        }
      </div>
    </div>
  `;

  container.querySelectorAll("[data-nf-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      app.viewState.notifFilter = btn.dataset.nfTab;
      app.renderView();
    });
  });

  document.getElementById("notif-search-input")?.addEventListener("input", (e) => {
    app.viewState.notifSearch = e.target.value;
    app.renderView();
  });

  container.querySelectorAll("[data-select-notif]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.dataset.selectNotif;
      app.viewState.selectedNotifId = id;
      window.FoodFlowStore.markNotificationRead(id);
      app.renderView();
    });
  });

  document.getElementById("mark-all-read-btn")?.addEventListener("click", () => {
    window.FoodFlowStore.markAllNotificationsRead();
    ui.toast("All Caught Up", "Every notification has been marked as read.", "success");
    app.renderView();
  });

  document.getElementById("notif-settings-btn")?.addEventListener("click", () => {
    ui.openModal({
      title: "Notification Channels & Escalation",
      body: `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <label class="login-checkbox"><input type="checkbox" checked /> <span>Push mobile alerts on Line Downtime (Mary Luong &amp; Millagros Correa)</span></label>
          <label class="login-checkbox"><input type="checkbox" checked /> <span>Low Raw Material threshold alert (&lt; 25% min stock)</span></label>
          <label class="login-checkbox"><input type="checkbox" checked /> <span>Batch expiry warning 5 days before expiration</span></label>
          <label class="login-checkbox"><input type="checkbox" checked /> <span>Daily executive summary email to Manager Jamil Walai</span></label>
        </div>
      `,
      confirmLabel: "Save Preferences",
      onConfirm: () => {
        ui.toast("Preferences Saved", "Alert routing rules updated for Main Factory.", "success");
        return true;
      }
    });
  });

  document.getElementById("notif-view-order-btn")?.addEventListener("click", () => {
    if (selected?.orderId) {
      app.navigate("production-orders", { selectedOrderId: selected.orderId });
    }
  });
};
