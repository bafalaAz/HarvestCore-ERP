/* FoodFlow ERP — Application Shell, Navigation Router, Live Telemetry & Global Interactions */

(function () {
  const PRODUCTION_SUBROUTES = [
    { id: "production-overview", label: "Production Overview" },
    { id: "production-orders", label: "Production Orders" },
    { id: "create-order", label: "Create Production Order" },
    { id: "production-planning", label: "Production Planning" },
    { id: "production-lines", label: "Production Lines" },
    { id: "monitoring", label: "Live Monitoring" },
    { id: "shift-handover", label: "Shift Handover" }
  ];

  const NAV_ITEMS = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard" },
    { id: "my-shift", label: "My Shift Kiosk", icon: "pulse" },
    { id: "production", label: "Production", icon: "factory", hasChildren: true },
    { id: "traceability", label: "Traceability & QR", icon: "qr" },
    { id: "notifications", label: "Notifications", icon: "bell", showUnread: true },
    { id: "raw-materials", label: "Raw Materials", icon: "raw" },
    { id: "inventory", label: "Inventory", icon: "inventory" },
    { id: "quality-control", label: "Quality Control", icon: "qc" },
    { id: "recipes-bom", label: "Recipes & BOM", icon: "bom" },
    { id: "procurement", label: "Procurement", icon: "procurement" },
    { id: "sales", label: "Sales", icon: "sales" },
    { id: "finance", label: "Finance", icon: "finance" },
    { id: "hr", label: "Human Resources", icon: "hr" },
    { id: "reports", label: "Reports", icon: "reports" },
    { id: "settings", label: "Settings", icon: "settings" }
  ];

  const app = {
    currentRoute: "dashboard",
    routeParams: {},
    productionExpanded: true,
    viewState: {},
    telemetryTimer: null,
    activePopover: null,

    init() {
      const st = window.FoodFlowStore.getState();
      document.documentElement.setAttribute("data-theme", st.theme || "light");

      // Register PWA Service Worker on http(s)
      if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      }

      window.addEventListener("beforeinstallprompt", (e) => {
        e.preventDefault();
        window.__DEFERRED_PWA_PROMPT__ = e;
      });

      // Global Keyboard Shortcut: Cmd/Ctrl + K opens Command Palette
      window.addEventListener("keydown", (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          if (window.FoodFlowStore.getUser()) {
            e.preventDefault();
            window.FoodFlowUI.openCommandPalette((r, p) => this.navigate(r, p));
          }
        }
        if (e.key === "Escape") {
          window.FoodFlowUI.closeModal();
          this.closePopover();
        }
      });

      document.addEventListener("click", (e) => {
        if (this.activePopover && !this.activePopover.contains(e.target) && !e.target.closest("[data-popover-trigger]")) {
          this.closePopover();
        }
      });

      window.FoodFlowStore.hydrateFromBackendIfAvailable();

      const user = window.FoodFlowStore.getUser();
      if (!user) {
        this.showLogin();
      } else {
        this.renderShell();
        this.startTelemetry();
      }
    },

    showLogin() {
      this.stopTelemetry();
      this.closePopover();
      window.FoodFlowAuth.renderLoginScreen((user) => {
        this.currentRoute = "dashboard";
        this.renderShell();
        this.startTelemetry();
        window.FoodFlowUI.toast(
          `Welcome, ${user.name}`,
          `Connected as ${user.role} (${user.employeeId}) · ${user.assignedLine}`,
          "success"
        );
      });
    },

    startTelemetry() {
      this.stopTelemetry();
      this.telemetryTimer = setInterval(() => {
        if (!window.FoodFlowStore.getUser()) return;
        window.FoodFlowStore.tickLiveTelemetry();
        // Smooth live DOM update on active telemetry views without jarring full-view re-render
        const clockEl = document.getElementById("mon-clock-pill");
        if (clockEl) {
          clockEl.textContent = `Dec 22, 2026 · ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
        }
        const speedEl = document.getElementById("ld-live-speed");
        const effEl = document.getElementById("ld-live-eff");
        if (speedEl && effEl && this.currentRoute === "line-details") {
          const line = window.FoodFlowStore.getState().lines.find((l) => l.id === this.viewState.detailLineId);
          if (line) {
            speedEl.innerHTML = `${line.speed} <span style="font-size:12px;font-weight:600;color:var(--ff-text-muted);">pcs/min</span>`;
            effEl.textContent = `${line.efficiency}%`;
          }
        }
      }, 3500);
    },

    stopTelemetry() {
      if (this.telemetryTimer) {
        clearInterval(this.telemetryTimer);
        this.telemetryTimer = null;
      }
    },

    isProductionRoute(route) {
      return PRODUCTION_SUBROUTES.some((s) => s.id === route) || route === "line-details";
    },

    navigate(route, params = {}) {
      this.currentRoute = route;
      this.routeParams = params || {};
      if (this.isProductionRoute(route)) this.productionExpanded = true;
      this.closeMobileDrawer();
      this.closePopover();
      this.updateNavHighlights();
      this.renderView();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    renderShell() {
      const root = document.getElementById("app-root");
      const st = window.FoodFlowStore.getState();
      const user = window.FoodFlowStore.getUser();
      const ui = window.FoodFlowUI;
      if (!user) return this.showLogin();

      const unread = st.notifications.filter((n) => n.unread).length;
      const factory = window.FOODFLOW_SEED.FACTORIES.find((f) => f.id === st.factoryId) || window.FOODFLOW_SEED.FACTORIES[0];

      root.innerHTML = `
        <div class="app-shell">
          <div class="sidebar-backdrop" id="sidebar-backdrop"></div>

          <!-- Left Navigation Sidebar -->
          <aside class="sidebar" id="app-sidebar">
            <div class="sidebar-header">
              <div class="brand-lockup" id="brand-home-btn">
                ${ui.brandSvg(30)}
                <div class="brand-text">
                  <strong>HARVESTCORE</strong>
                  <span>ERP</span>
                </div>
              </div>
              <button type="button" class="sidebar-close-mobile" id="close-drawer-btn" aria-label="Close Menu">✕</button>
            </div>

            <nav class="sidebar-nav" id="sidebar-nav">
              ${NAV_ITEMS.map((item) => {
                if (item.hasChildren) {
                  const isProdActive = this.isProductionRoute(this.currentRoute);
                  return `
                    <button type="button" class="nav-item ${isProdActive ? "active" : ""} ${this.productionExpanded ? "expanded" : ""}" id="nav-production-toggle">
                      <span class="nav-item-left">${ui.icon(item.icon)} <span>${item.label}</span></span>
                      ${ui.icon("chevronRight")}
                    </button>
                    <div class="nav-submenu ${this.productionExpanded ? "open" : ""}" id="nav-production-submenu">
                      ${PRODUCTION_SUBROUTES.map((sub) => {
                        const subActive = this.currentRoute === sub.id || (sub.id === "production-lines" && this.currentRoute === "line-details");
                        return `<button type="button" class="nav-subitem ${subActive ? "active" : ""}" data-route="${sub.id}">${sub.label}</button>`;
                      }).join("")}
                    </div>
                  `;
                }
                const active = this.currentRoute === item.id;
                return `
                  <button type="button" class="nav-item ${active ? "active" : ""}" data-route="${item.id}">
                    <span class="nav-item-left">${ui.icon(item.icon)} <span>${item.label}</span></span>
                    ${item.showUnread && unread > 0 ? `<span class="nav-badge" id="sidebar-unread-badge">${unread}</span>` : ui.icon("chevronRight")}
                  </button>
                `;
              }).join("")}
            </nav>

            <div class="sidebar-footer">
              <button type="button" class="factory-switcher" id="factory-switcher-btn" data-popover-trigger="factory">
                <div class="factory-switcher-left">
                  <div class="factory-icon-box">${ui.icon("factory")}</div>
                  <div class="factory-meta">
                    <span>Factory</span>
                    <strong>${factory.name}</strong>
                  </div>
                </div>
                <span style="color:var(--ff-text-muted);font-size:12px;">▾</span>
              </button>
            </div>
          </aside>

          <!-- Main Workspace Column -->
          <div class="main-wrapper">
            <header class="topbar">
              <div class="topbar-left">
                <button type="button" class="mobile-menu-btn" id="open-drawer-btn" aria-label="Open Navigation">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                </button>
                <div class="global-search-box">
                  ${ui.icon("search")}
                  <input type="text" class="global-search-input" id="global-search-trigger" placeholder="${ui.t("searchAnything")}" readonly />
                  <span class="search-kbd">⌘K</span>
                </div>
              </div>

              <div class="topbar-right">
                <button type="button" class="topbar-icon-btn btn-tactile" id="topbar-qr-btn" title="Scan QR / Trace Batch">
                  ${ui.icon("qr")}
                </button>
                <button type="button" class="topbar-icon-btn btn-tactile" id="topbar-live-btn" title="Live Production Monitoring">
                  <span class="live-dot"></span>
                </button>
                <button type="button" class="topbar-icon-btn btn-tactile" id="topbar-notif-btn" title="Notifications">
                  ${ui.icon("bell")}
                  ${unread > 0 ? `<span class="notif-count-badge" id="topbar-unread-badge">${unread}</span>` : ""}
                </button>
                <button type="button" class="profile-trigger" id="profile-trigger-btn" data-popover-trigger="profile">
                  <span class="avatar-circle" style="background:${user.avatarBg}">${user.initials}</span>
                  <div class="profile-info">
                    <strong>${user.name}</strong>
                    <span>${user.role}</span>
                  </div>
                  <span style="color:var(--ff-text-muted);font-size:12px;">▾</span>
                </button>
              </div>
            </header>

            <main class="page-content" id="page-content"></main>
          </div>

          <!-- Native-Feel Mobile Bottom Navigation Bar (iPhone & Android) -->
          <nav class="mobile-bottom-nav" id="mobile-bottom-nav">
            <button type="button" class="mobile-tab-btn ${this.currentRoute === "dashboard" ? "active" : ""}" data-route="dashboard">${ui.icon("dashboard")}<span>Home</span></button>
            <button type="button" class="mobile-tab-btn ${this.currentRoute === "production-orders" ? "active" : ""}" data-route="production-orders">${ui.icon("bom")}<span>Orders</span></button>
            <button type="button" class="mobile-tab-btn ${this.currentRoute === "production-lines" || this.currentRoute === "line-details" ? "active" : ""}" data-route="production-lines">${ui.icon("factory")}<span>Lines</span></button>
            <button type="button" class="mobile-tab-btn ${this.currentRoute === "monitoring" ? "active" : ""}" data-route="monitoring">${ui.icon("pulse")}<span>Live</span></button>
            <button type="button" class="mobile-tab-btn" id="mobile-more-btn">${ui.icon("hr")}<span>Menu</span></button>
          </nav>
        </div>
      `;

      // Bind Navigation & Shell Events
      document.getElementById("brand-home-btn")?.addEventListener("click", () => this.navigate("dashboard"));
      document.getElementById("topbar-qr-btn")?.addEventListener("click", () => this.navigate("traceability"));
      document.getElementById("topbar-live-btn")?.addEventListener("click", () => this.navigate("monitoring"));
      document.getElementById("topbar-notif-btn")?.addEventListener("click", () => this.navigate("notifications"));

      document.getElementById("global-search-trigger")?.addEventListener("click", () => {
        ui.openCommandPalette((r, p) => this.navigate(r, p));
      });

      document.getElementById("nav-production-toggle")?.addEventListener("click", () => {
        this.productionExpanded = !this.productionExpanded;
        document.getElementById("nav-production-toggle")?.classList.toggle("expanded", this.productionExpanded);
        document.getElementById("nav-production-submenu")?.classList.toggle("open", this.productionExpanded);
      });

      root.querySelectorAll("[data-route]").forEach((btn) => {
        btn.addEventListener("click", () => this.navigate(btn.dataset.route));
      });

      document.getElementById("open-drawer-btn")?.addEventListener("click", () => this.openMobileDrawer());
      document.getElementById("mobile-more-btn")?.addEventListener("click", () => this.openMobileDrawer());
      document.getElementById("close-drawer-btn")?.addEventListener("click", () => this.closeMobileDrawer());
      document.getElementById("sidebar-backdrop")?.addEventListener("click", () => this.closeMobileDrawer());

      document.getElementById("profile-trigger-btn")?.addEventListener("click", (e) => {
        this.openProfilePopover(e.currentTarget);
      });

      document.getElementById("factory-switcher-btn")?.addEventListener("click", (e) => {
        this.openFactoryPopover(e.currentTarget);
      });

      this.renderView();
    },

    updateNavHighlights() {
      const st = window.FoodFlowStore.getState();
      const unread = st.notifications.filter((n) => n.unread).length;

      document.querySelectorAll("#sidebar-nav .nav-item, #sidebar-nav .nav-subitem, #mobile-bottom-nav .mobile-tab-btn").forEach((el) => {
        el.classList.remove("active");
      });

      document.querySelectorAll("#sidebar-nav [data-route], #mobile-bottom-nav [data-route]").forEach((el) => {
        const r = el.dataset.route;
        const isActive = r === this.currentRoute || (r === "production-lines" && this.currentRoute === "line-details");
        if (isActive) el.classList.add("active");
      });

      const prodToggle = document.getElementById("nav-production-toggle");
      const prodSub = document.getElementById("nav-production-submenu");
      if (prodToggle) {
        prodToggle.classList.toggle("active", this.isProductionRoute(this.currentRoute));
        prodToggle.classList.toggle("expanded", this.productionExpanded);
      }
      if (prodSub) prodSub.classList.toggle("open", this.productionExpanded);

      const topBadge = document.getElementById("topbar-unread-badge");
      const sideBadge = document.getElementById("sidebar-unread-badge");
      [topBadge, sideBadge].forEach((b) => {
        if (!b) return;
        b.textContent = unread;
        b.style.display = unread > 0 ? "flex" : "none";
      });
    },

    renderView() {
      const container = document.getElementById("page-content");
      if (!container) return;
      this.updateNavHighlights();
      const handler = window.FoodFlowViews[this.currentRoute] || window.FoodFlowViews.dashboard;
      handler(container, this, this.routeParams);
    },

    openMobileDrawer() {
      document.getElementById("app-sidebar")?.classList.add("mobile-open");
      document.getElementById("sidebar-backdrop")?.classList.add("open");
    },

    closeMobileDrawer() {
      document.getElementById("app-sidebar")?.classList.remove("mobile-open");
      document.getElementById("sidebar-backdrop")?.classList.remove("open");
    },

    closePopover() {
      if (this.activePopover) {
        this.activePopover.remove();
        this.activePopover = null;
      }
    },

    openProfilePopover(anchor) {
      if (this.activePopover && this.activePopover.dataset.kind === "profile") {
        this.closePopover();
        return;
      }
      this.closePopover();
      const rect = anchor.getBoundingClientRect();
      const user = window.FoodFlowStore.getUser();
      const st = window.FoodFlowStore.getState();

      const pop = document.createElement("div");
      pop.className = "popover-menu";
      pop.dataset.kind = "profile";
      pop.style.top = `${rect.bottom + 8}px`;
      pop.style.right = `${Math.max(12, window.innerWidth - rect.right)}px`;
      pop.innerHTML = `
        <div class="popover-header">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="avatar-circle" style="background:${user.avatarBg}">${user.initials}</span>
            <div>
              <div style="font-weight:800;font-size:13.5px;">${user.name}</div>
              <div style="font-size:11.5px;color:var(--ff-text-muted);">${user.employeeId} · ${user.username}</div>
            </div>
          </div>
          <div style="margin-top:8px;display:flex;align-items:center;justify-content:space-between;">
            <span class="role-pill role-${user.role.toLowerCase()}">${user.role}</span>
            <span style="font-size:11px;color:var(--ff-text-muted);">${user.assignedLine}</span>
          </div>
        </div>
        <button type="button" class="popover-item" id="pop-go-hr"><span>Team Directory &amp; Role Switch</span><span>→</span></button>
        <button type="button" class="popover-item" id="pop-toggle-theme"><span>Theme: ${st.theme === "dark" ? "Night Shift Dark" : "HarvestCore Light"}</span><span>◐</span></button>
        <button type="button" class="popover-item" id="pop-go-settings"><span>Settings &amp; Multi-Platform Apps</span><span>⚙</span></button>
        <div style="height:1px;background:var(--ff-divider);margin:6px 4px;"></div>
        <button type="button" class="popover-item danger" id="pop-sign-out"><span>Sign Out &amp; Lock Session</span><span>↪</span></button>
      `;
      document.body.appendChild(pop);
      this.activePopover = pop;

      pop.querySelector("#pop-go-hr").addEventListener("click", () => this.navigate("hr"));
      pop.querySelector("#pop-go-settings").addEventListener("click", () => this.navigate("settings"));
      pop.querySelector("#pop-toggle-theme").addEventListener("click", () => {
        const next = st.theme === "dark" ? "light" : "dark";
        window.FoodFlowStore.setTheme(next);
        this.closePopover();
        window.FoodFlowUI.toast("Theme Switched", next === "dark" ? "Night Shift Dark active." : "HarvestCore Light active.", "info");
      });
      pop.querySelector("#pop-sign-out").addEventListener("click", () => {
        window.FoodFlowStore.addAudit("Signed out");
        window.FoodFlowStore.setSession(null, false);
        this.showLogin();
      });
    },

    openFactoryPopover(anchor) {
      if (this.activePopover && this.activePopover.dataset.kind === "factory") {
        this.closePopover();
        return;
      }
      this.closePopover();
      const rect = anchor.getBoundingClientRect();
      const st = window.FoodFlowStore.getState();

      const pop = document.createElement("div");
      pop.className = "popover-menu";
      pop.dataset.kind = "factory";
      pop.style.left = `${Math.max(12, rect.left)}px`;
      pop.style.bottom = `${window.innerHeight - rect.top + 8}px`;
      pop.innerHTML = `
        <div class="popover-header"><strong style="font-size:12.5px;">Switch Manufacturing Facility</strong></div>
        ${window.FOODFLOW_SEED.FACTORIES.map(
          (f) => `
          <button type="button" class="popover-item" data-pick-factory="${f.id}">
            <div>
              <div style="font-weight:700;">${f.name}</div>
              <div style="font-size:11px;color:var(--ff-text-muted);">${f.location}</div>
            </div>
            ${st.factoryId === f.id ? '<span style="color:var(--ff-forest-700);font-weight:900;">✓</span>' : ""}
          </button>
        `
        ).join("")}
      `;
      document.body.appendChild(pop);
      this.activePopover = pop;

      pop.querySelectorAll("[data-pick-factory]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const fid = btn.dataset.pickFactory;
          window.FoodFlowStore.setFactory(fid);
          const fObj = window.FOODFLOW_SEED.FACTORIES.find((x) => x.id === fid);
          this.closePopover();
          window.FoodFlowUI.toast("Facility Switched", `Now managing ${fObj?.name || fid}.`, "success");
          this.renderShell();
        });
      });
    }
  };

  window.FoodFlowApp = app;
  document.addEventListener("DOMContentLoaded", () => app.init());
})();
