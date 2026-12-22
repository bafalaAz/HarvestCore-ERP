/* FoodFlow ERP — Icons, i18n, Toasts, Modals, Command Palette & Animated Counters */

window.FoodFlowUI = (function () {
  const I18N = {
    en: {
      heroTitle: "Smarter Management for a Healthier Tomorrow",
      heroSub: "Streamline your food manufacturing operations with an integrated ERP system.",
      welcomeBack: "Welcome Back",
      signInSub: "Sign in to your account to continue",
      emailOrEmp: "Username, Email or Employee ID",
      passwordPlaceholder: "Password",
      rememberMe: "Remember Me",
      forgotPw: "Forgot Password?",
      signIn: "Sign In",
      goodMorning: "Good Morning",
      dashboardSub: "Here's what's happening at your factory today.",
      searchAnything: "Search orders, lines, workers, materials..."
    },
    es: {
      heroTitle: "Gestión Inteligente para un Mañana Más Saludable",
      heroSub: "Optimice sus operaciones de producción alimentaria con un sistema ERP integrado.",
      welcomeBack: "Bienvenido de Nuevo",
      signInSub: "Inicie sesión en su cuenta para continuar",
      emailOrEmp: "Usuario, Correo o ID de Empleado",
      passwordPlaceholder: "Contraseña",
      rememberMe: "Recordarme",
      forgotPw: "¿Olvidaste tu contraseña?",
      signIn: "Iniciar Sesión",
      goodMorning: "Buenos Días",
      dashboardSub: "Esto es lo que sucede hoy en su planta de producción.",
      searchAnything: "Buscar órdenes, líneas, operadores, materiales..."
    },
    fr: {
      heroTitle: "Une Gestion Intelligente pour un Avenir Plus Sain",
      heroSub: "Optimisez vos opérations de production agroalimentaire avec un ERP intégré.",
      welcomeBack: "Bon Retour",
      signInSub: "Connectez-vous à votre compte pour continuer",
      emailOrEmp: "Identifiant, E-mail ou Matricule",
      passwordPlaceholder: "Mot de passe",
      rememberMe: "Se souvenir de moi",
      forgotPw: "Mot de passe oublié ?",
      signIn: "Se connecter",
      goodMorning: "Bonjour",
      dashboardSub: "Voici ce qui se passe dans votre usine aujourd'hui.",
      searchAnything: "Rechercher ordres, lignes, opérateurs, matières..."
    }
  };

  function t(key) {
    const lang = window.FoodFlowStore?.getState()?.language || "en";
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function brandSvg(size = 32) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M32 52 C32 34, 22 22, 9 18 C10 34, 18 46, 32 52 Z" fill="#1E5631"/>
        <path d="M32 52 C32 31, 44 18, 56 12 C55 32, 47 46, 32 52 Z" fill="#3FA660"/>
        <path d="M32 52 C31 39, 34 29, 41 21 C36 30, 35 40, 32 52 Z" fill="#E6F6EC"/>
        <rect x="30.2" y="48" width="3.6" height="8" rx="1.8" fill="#1E5631"/>
      </svg>
    `;
  }

  const ICONS = {
    dashboard: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>`,
    factory: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/></svg>`,
    bell: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    raw: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    inventory: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
    qc: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    bom: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
    procurement: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
    sales: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
    finance: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
    hr: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    reports: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
    settings: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    pulse: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    calendar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    chevronRight: `<svg class="nav-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"/></svg>`,
    search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>`,
    eye: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
    play: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    pause: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`,
    clock: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    refresh: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
    download: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
    wrench: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    camera: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>`,
    arrowLeft: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
    arrowRight: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
    qr: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z"/></svg>`
  };

  function icon(name) {
    return ICONS[name] || "";
  }

  function statusSlug(status) {
    return String(status || "planned").toLowerCase().replace(/\s+/g, "-");
  }

  function badge(status) {
    return `<span class="status-badge status-${statusSlug(status)}">${status}</span>`;
  }

  // Stacked Toast System
  function toast(title, message, type = "success") {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const el = document.createElement("div");
    el.className = `toast toast-${type}`;
    el.innerHTML = `
      <span class="toast-dot"></span>
      <div style="flex:1;min-width:0;">
        <div style="font-weight:800;font-size:13px;color:var(--ff-text-primary);">${title}</div>
        <div style="font-size:12.5px;color:var(--ff-text-secondary);margin-top:2px;">${message}</div>
      </div>
    `;
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add("exiting");
      setTimeout(() => el.remove(), 250);
    }, 3400);
  }

  // Modal Dialog Engine
  function openModal({ title, body, confirmLabel = "Confirm", cancelLabel = "Cancel", onConfirm, hideFooter = false }) {
    closeModal();
    const backdrop = document.createElement("div");
    backdrop.id = "ff-modal-backdrop";
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="modal-dialog" role="dialog" aria-modal="true">
        <div class="modal-header">
          <h3>${title}</h3>
          <button type="button" class="btn-icon" id="ff-modal-close" aria-label="Close">✕</button>
        </div>
        <div class="modal-body">${body}</div>
        ${
          hideFooter
            ? ""
            : `
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary btn-tactile" id="ff-modal-cancel">${cancelLabel}</button>
            <button type="button" class="btn btn-primary btn-tactile" id="ff-modal-confirm">${confirmLabel}</button>
          </div>
        `
        }
      </div>
    `;
    document.body.appendChild(backdrop);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.getElementById("ff-modal-close")?.addEventListener("click", closeModal);
    document.getElementById("ff-modal-cancel")?.addEventListener("click", closeModal);
    document.getElementById("ff-modal-confirm")?.addEventListener("click", () => {
      if (!onConfirm || onConfirm() !== false) closeModal();
    });
  }

  function closeModal() {
    document.getElementById("ff-modal-backdrop")?.remove();
  }

  // Command Palette (⌘K / Ctrl+K)
  function openCommandPalette(navigateFn) {
    const st = window.FoodFlowStore.getState();
    const pages = [
      { label: "Dashboard Overview", sub: "Main factory KPIs & production overview", route: "dashboard" },
      { label: "Production Management", sub: "Monitor & manage daily operations", route: "production-overview" },
      { label: "Production Orders", sub: "Track all orders & live order details", route: "production-orders" },
      { label: "Create Production Order", sub: "Plan new order with live BOM stock check", route: "create-order" },
      { label: "Production Planning", sub: "Weekly Gantt schedule & forecast", route: "production-planning" },
      { label: "Production Lines", sub: "Manage Lines 1–4 & live speed", route: "production-lines" },
      { label: "Live Production Monitoring", sub: "Real-time cameras, HACCP thermal gauges & trends", route: "monitoring" },
      { label: "My Shift · Floor Kiosk", sub: "Worker clock-in, GMP checklist, rapid output & Call Supervisor", route: "my-shift" },
      { label: "Digital Shift Handover", sub: "Leader → Supervisor → Manager digital sign-off log", route: "shift-handover" },
      { label: "QR Batch Traceability", sub: "Scan QR, farm-to-pallet lot genealogy & printable pallet labels", route: "traceability" },
      { label: "Notifications Center", sub: "Alerts, batch warnings & updates", route: "notifications" },
      { label: "Raw Materials", sub: "Stock thresholds & restocking", route: "raw-materials" },
      { label: "Inventory & Batches", sub: "Finished goods & expiry monitoring", route: "inventory" },
      { label: "Quality Control", sub: "Batch inspections & lab approvals", route: "quality-control" },
      { label: "Recipes & BOM", sub: "Formulas & ingredient scaling", route: "recipes-bom" },
      { label: "Human Resources & Team", sub: "Jamil, Mary, Millagros & 6 Floor Workers", route: "hr" },
      { label: "Reports & Export", sub: "CSV exports & printable shift reports", route: "reports" },
      { label: "Settings & Cross-Platform Apps", sub: "macOS, Windows, Linux, Android, iOS & Web", route: "settings" }
    ];

    openModal({
      title: "Quick Command & Global Search",
      hideFooter: true,
      body: `
        <input class="ff-input" id="cmd-palette-input" placeholder="Jump to page, order (PO-2026-1045), worker (Alondra, Mary, Jamil)..." autofocus />
        <div id="cmd-palette-results" style="margin-top:12px;display:flex;flex-direction:column;gap:6px;max-height:360px;overflow-y:auto;"></div>
      `
    });

    const input = document.getElementById("cmd-palette-input");
    const results = document.getElementById("cmd-palette-results");

    function renderMatches(q) {
      const term = (q || "").trim().toLowerCase();
      const hits = [];
      pages.forEach((p) => {
        if (!term || p.label.toLowerCase().includes(term) || p.sub.toLowerCase().includes(term)) {
          hits.push({ title: p.label, sub: p.sub, tag: "Screen", action: () => navigateFn(p.route) });
        }
      });
      if (term) {
        st.orders.forEach((o) => {
          if (o.id.toLowerCase().includes(term) || o.product.toLowerCase().includes(term)) {
            hits.push({
              title: `${o.id} · ${o.product}`,
              sub: `${o.qty.toLocaleString()} ${o.unit} · ${o.status} · ${o.lineName}`,
              tag: "Order",
              action: () => navigateFn("production-orders", { selectedOrderId: o.id })
            });
          }
        });
        st.users.forEach((u) => {
          if (u.name.toLowerCase().includes(term) || u.role.toLowerCase().includes(term) || u.assignedLine.toLowerCase().includes(term)) {
            hits.push({
              title: u.name,
              sub: `${u.role} · ${u.assignedLine} · ${u.shift}`,
              tag: u.role,
              action: () => navigateFn("hr")
            });
          }
        });
        st.lines.forEach((l) => {
          if (l.name.toLowerCase().includes(term) || l.currentProduct.toLowerCase().includes(term)) {
            hits.push({
              title: l.name,
              sub: `${l.status} · ${l.currentProduct} (${l.speed} pcs/min)`,
              tag: "Line",
              action: () => navigateFn("line-details", { lineId: l.id })
            });
          }
        });
      }

      results.innerHTML = hits.slice(0, 14).map((h, i) => `
        <button type="button" class="quick-action-btn" data-cmd-idx="${i}" style="justify-content:space-between;">
          <div>
            <div style="font-weight:700;font-size:13.5px;">${h.title}</div>
            <div style="font-size:12px;color:var(--ff-text-muted);">${h.sub}</div>
          </div>
          <span class="status-badge status-planned">${h.tag}</span>
        </button>
      `).join("") || `<div style="padding:20px;text-align:center;color:var(--ff-text-muted);">No matching orders, people, or modules found.</div>`;

      results.querySelectorAll("[data-cmd-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = hits[Number(btn.dataset.cmdIdx)];
          closeModal();
          if (item && item.action) item.action();
        });
      });
    }

    renderMatches("");
    input.addEventListener("input", (e) => renderMatches(e.target.value));
    setTimeout(() => input.focus(), 30);
  }

  // Smooth Animated KPI Counter (easeOutExpo)
  function animateCounters(rootEl) {
    const els = (rootEl || document).querySelectorAll("[data-count-to]");
    els.forEach((el) => {
      const target = parseFloat(el.dataset.countTo);
      if (isNaN(target)) return;
      const decimals = Number(el.dataset.decimals || 0);
      const prefix = el.dataset.prefix || "";
      const suffix = el.dataset.suffix || "";
      const duration = 620;
      const start = performance.now();

      function step(now) {
        const p = Math.min(1, (now - start) / duration);
        const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        const val = target * eased;
        const formatted = decimals > 0
          ? val.toFixed(decimals)
          : Math.round(val).toLocaleString();
        el.textContent = `${prefix}${formatted}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // Floating Chart Tooltip Helper
  function attachTooltips(container) {
    let tip = document.getElementById("ff-chart-tooltip");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "ff-chart-tooltip";
      tip.className = "chart-tooltip hidden";
      document.body.appendChild(tip);
    }
    container.querySelectorAll("[data-tooltip]").forEach((node) => {
      node.addEventListener("mouseenter", (e) => {
        tip.innerHTML = node.dataset.tooltip;
        tip.classList.remove("hidden");
        tip.style.left = `${e.clientX}px`;
        tip.style.top = `${e.clientY - 8}px`;
      });
      node.addEventListener("mousemove", (e) => {
        tip.style.left = `${e.clientX}px`;
        tip.style.top = `${e.clientY - 8}px`;
      });
      node.addEventListener("mouseleave", () => {
        tip.classList.add("hidden");
      });
    });
  }

  function openDowntimeModal(line, onComplete) {
    openModal({
      title: `Pause / Log Downtime — ${line.name}`,
      body: `
        <p style="margin:0 0 12px;color:var(--ff-text-secondary);">Capturing root-cause reason keeps your Plant OEE and Downtime Pareto accurate.</p>
        <div class="field-group" style="margin-bottom:12px;">
          <label class="field-label">Downtime Reason Category</label>
          <select class="ff-select" id="dt-reason-sel">
            <option>Sanitation / CIP</option>
            <option>Product Changeover</option>
            <option>Mechanical Adjustment</option>
            <option>Material Wait</option>
            <option>Quality Hold</option>
            <option>Planned Maintenance</option>
          </select>
        </div>
        <div class="form-grid-2" style="margin-bottom:12px;">
          <div class="field-group">
            <label class="field-label">Target Line State</label>
            <select class="ff-select" id="dt-state-sel">
              <option value="Paused">Paused</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Stopped">Stopped</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">Est. Duration (Minutes)</label>
            <input type="number" class="ff-input" id="dt-mins" value="20" min="1" max="480"/>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label">Operator / Supervisor Notes</label>
          <textarea class="ff-textarea" id="dt-notes" placeholder="Root cause or corrective step..."></textarea>
        </div>
      `,
      confirmLabel: "Log Downtime & Pause Line",
      onConfirm: () => {
        const cat = document.getElementById("dt-reason-sel").value;
        const stVal = document.getElementById("dt-state-sel").value;
        const mins = Number(document.getElementById("dt-mins").value) || 15;
        const note = document.getElementById("dt-notes").value.trim();
        window.FoodFlowStore.updateLineStatus(line.id, stVal, note || cat, cat, mins);
        toast("Downtime Logged", `${line.name} set to ${stVal} (${cat} · ${mins}m). OEE updated.`, "warning");
        if (onComplete) onComplete();
        return true;
      }
    });
  }

  function openPalletLabelModal(batch) {
    const payload = `HARVESTCORE|BATCH:${batch.batchId}|ORDER:${batch.orderId}|PROD:${batch.product}|EXP:${batch.expiryDate}`;
    openModal({
      title: `Pallet QR Shipping Label — #${batch.batchId}`,
      body: `
        <div class="pallet-label-sheet">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;">
            <div style="flex:1;min-width:200px;">
              <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                ${brandSvg(24)}
                <strong style="font-size:13px;letter-spacing:0.06em;">HARVESTCORE ERP</strong>
              </div>
              <div style="font-size:19px;font-weight:800;">${batch.product}</div>
              <div style="font-size:13px;font-weight:800;color:#1E5631;margin:4px 0 10px;">BATCH #${batch.batchId} · ${batch.orderId}</div>
              <div style="font-size:12px;line-height:1.65;">
                <div><strong>Quantity:</strong> ${batch.qty}</div>
                <div><strong>Production Line:</strong> ${batch.line}</div>
                <div><strong>Produced:</strong> ${batch.producedDate} · <strong>Exp:</strong> ${batch.expiryDate}</div>
                <div><strong>HACCP QC:</strong> ${batch.qcId} (${batch.status})</div>
                <div><strong>Crew:</strong> ${batch.operators.join(", ")}</div>
              </div>
            </div>
            <div style="text-align:center;">
              ${window.FoodFlowCharts.qrSvg(payload, 140)}
              <div style="font-family:monospace;font-size:11px;font-weight:700;margin-top:4px;">${batch.batchId}</div>
            </div>
          </div>
        </div>
      `,
      confirmLabel: "Print Pallet Label",
      onConfirm: () => {
        setTimeout(() => window.print(), 180);
        toast("Label Ready", `Sent Pallet Tag #${batch.batchId} to print dialog.`, "success");
        return true;
      }
    });
  }

  function openQRScannerModal(onFound) {
    const batches = window.FoodFlowStore.getState().traceBatches;
    let streamRef = null;
    openModal({
      title: "QR / Barcode Lot Scanner",
      hideFooter: true,
      body: `
        <div style="text-align:center;">
          <div id="qr-cam-box" style="position:relative;border-radius:14px;overflow:hidden;background:#0F1E16;height:210px;display:flex;align-items:center;justify-content:center;color:#A8DFB8;margin-bottom:14px;">
            <video id="qr-video-el" autoplay playsinline muted style="width:100%;height:100%;object-fit:cover;display:none;"></video>
            <div id="qr-cam-fallback" style="padding:26px 86px;position:relative;z-index:2;">
              <div style="font-weight:800;font-size:13.5px;color:#FFF;margin-bottom:5px;">Live Camera &amp; Lot Scanner</div>
              <div style="font-size:11.5px;opacity:0.88;line-height:1.45;">Activate camera on mobile or pick a batch below for instant lookup.</div>
            </div>
            <div style="position:absolute;inset:14px 48px;border:2px solid #48B86B;border-radius:12px;pointer-events:none;box-shadow:0 0 0 999px rgba(10,24,16,0.35);"></div>
          </div>
          <div style="display:flex;gap:8px;justify-content:center;margin-bottom:14px;">
            <button type="button" class="btn btn-sm btn-primary btn-tactile" id="qr-start-cam-btn">${icon("camera")} Activate Device Camera</button>
          </div>
          <div style="text-align:left;font-size:12px;font-weight:700;color:var(--ff-text-muted);margin-bottom:8px;">INSTANT SIMULATED FLOOR SCAN</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${batches.map((b) => `<button type="button" class="quick-action-btn" data-sim-scan="${b.batchId}"><span><strong>#${b.batchId}</strong><br/><span style="font-size:11px;color:var(--ff-text-muted);">${b.product}</span></span></button>`).join("")}
          </div>
        </div>
      `
    });

    const stopCam = () => {
      if (streamRef) {
        streamRef.getTracks().forEach((tr) => tr.stop());
        streamRef = null;
      }
    };
    document.getElementById("ff-modal-close")?.addEventListener("click", stopCam);

    document.getElementById("qr-start-cam-btn")?.addEventListener("click", async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        toast("Camera Unavailable", "Use the Instant Simulated Floor Scan buttons below on this browser.", "info");
        return;
      }
      try {
        streamRef = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        const vid = document.getElementById("qr-video-el");
        if (vid) {
          vid.srcObject = streamRef;
          vid.style.display = "block";
          document.getElementById("qr-cam-fallback").style.display = "none";
          toast("Camera Active", "Point your phone camera at any HarvestCore QR pallet label.", "success");
        }
      } catch (_) {
        toast("Camera Permission Needed", "Grant camera access on mobile or use simulated scan below.", "warning");
      }
    });

    document.querySelectorAll("[data-sim-scan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopCam();
        const bid = btn.dataset.simScan;
        closeModal();
        toast("QR Scanned", `Loaded complete lot genealogy for Batch #${bid}.`, "success");
        if (onFound) onFound(bid);
      });
    });
  }

  function openHACCPReportModal() {
    const st = window.FoodFlowStore.getState();
    const oee = window.FoodFlowStore.computeOEE();
    openModal({
      title: "FDA / HACCP Shift Compliance Report",
      body: `
        <div class="pallet-label-sheet" style="border-style:solid;border-width:1.5px;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #1E5631;padding-bottom:10px;margin-bottom:12px;">
            <div style="display:flex;align-items:center;gap:8px;">
              ${brandSvg(26)}
              <div>
                <div style="font-weight:800;font-size:15px;">HARVESTCORE ERP · HACCP AUDIT SHEET</div>
                <div style="font-size:11.5px;color:#4E6056;">Main Factory · Dec 22, 2026 · Manager: Jamil Walai · Supervisor: Mary Luong</div>
              </div>
            </div>
            <span class="status-badge status-running">OEE ${oee.oee}%</span>
          </div>
          <div style="font-weight:800;font-size:12.5px;margin-bottom:6px;">1. THERMAL CRITICAL CONTROL POINTS (CCPs)</div>
          ${st.haccpSensors.map((s) => `<div class="kv-row"><span>${s.lineName} (${s.zone})</span><strong>${s.currentTemp}${s.unit} · Safe ${s.minSafe}–${s.maxSafe}${s.unit} (${s.status})</strong></div>`).join("")}
          <div style="font-weight:800;font-size:12.5px;margin:12px 0 6px;">2. LAB QUALITY INSPECTIONS</div>
          ${st.qcInspections.slice(0, 4).map((q) => `<div class="kv-row"><span>${q.batch} · ${q.product}</span><strong>pH ${q.ph} · ${q.temp} · ${q.status} (${q.approver})</strong></div>`).join("")}
          <div style="font-weight:800;font-size:12.5px;margin:12px 0 6px;">3. DIGITAL SHIFT SIGN-OFFS</div>
          ${st.shiftHandovers.slice(0, 2).map((sh) => `<div class="kv-row"><span>${sh.shift}</span><strong>${sh.supervisorSigCode || "Pending"} ${sh.managerSigCode ? "· " + sh.managerSigCode : ""}</strong></div>`).join("")}
        </div>
      `,
      confirmLabel: "Print / Save PDF",
      onConfirm: () => {
        setTimeout(() => window.print(), 180);
        toast("HACCP Report Ready", "Opened print/PDF dialog for FDA compliance sheet.", "success");
        return true;
      }
    });
  }

  return {
    t,
    brandSvg,
    icon,
    badge,
    statusSlug,
    toast,
    openModal,
    closeModal,
    openCommandPalette,
    openDowntimeModal,
    openPalletLabelModal,
    openQRScannerModal,
    openHACCPReportModal,
    animateCounters,
    attachTooltips
  };
})();
