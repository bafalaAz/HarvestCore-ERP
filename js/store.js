/* FoodFlow ERP — Persistent State Store, RBAC Permissions & Optional Backend Sync */

window.FoodFlowStore = (function () {
  const STORAGE_KEY = "harvestcore_erp_state_v2";
  const SESSION_KEY = "harvestcore_erp_session_v1";
  const SYNC_URL_KEY = "harvestcore_sync_endpoint_v1";

  const ROLE_PERMISSIONS = {
    Manager: {
      level: 4,
      canCreateOrder: true,
      canCancelOrder: true,
      canControlLines: true,
      canApproveQC: true,
      canManageUsers: true,
      canViewFinance: true,
      canEditSettings: true,
      canExportReports: true,
      canRestock: true,
      canLogOutput: true,
      description: "Full Executive & Plant Administration Access"
    },
    Supervisor: {
      level: 3,
      canCreateOrder: true,
      canCancelOrder: true,
      canControlLines: true,
      canApproveQC: true,
      canManageUsers: false,
      canViewFinance: true,
      canEditSettings: true,
      canExportReports: true,
      canRestock: true,
      canLogOutput: true,
      description: "Production Lines, Orders, QC Approvals & Shift Supervision"
    },
    Leader: {
      level: 2,
      canCreateOrder: true,
      canCancelOrder: false,
      canControlLines: true,
      canApproveQC: true,
      canManageUsers: false,
      canViewFinance: false,
      canEditSettings: false,
      canExportReports: true,
      canRestock: true,
      canLogOutput: true,
      description: "Floor Shift Leadership, Order Tracking & Batch Sign-off"
    },
    Worker: {
      level: 1,
      canCreateOrder: false,
      canCancelOrder: false,
      canControlLines: false,
      canApproveQC: false,
      canManageUsers: false,
      canViewFinance: false,
      canEditSettings: false,
      canExportReports: false,
      canRestock: false,
      canLogOutput: true,
      description: "Assigned Line Operator — Output Logging, QC Samples & Alerts"
    }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function defaultState() {
    const seed = window.FOODFLOW_SEED;
    return {
      version: 1,
      factoryId: "main",
      language: "en",
      theme: "light",
      liveTelemetry: true,
      users: clone(seed.USERS),
      products: clone(seed.PRODUCTS),
      rawMaterials: clone(seed.RAW_MATERIALS),
      lines: clone(seed.LINES),
      orders: clone(seed.ORDERS),
      notifications: clone(seed.NOTIFICATIONS),
      scheduleBlocks: clone(seed.SCHEDULE_BLOCKS),
      upcomingActivities: clone(seed.UPCOMING_ACTIVITIES),
      qcInspections: clone(seed.QC_INSPECTIONS),
      procurement: clone(seed.PROCUREMENT),
      salesOrders: clone(seed.SALES_ORDERS),
      recentEvents: clone(seed.RECENT_EVENTS),
      downtimeLogs: clone(seed.DOWNTIME_LOGS),
      shiftHandovers: clone(seed.SHIFT_HANDOVERS),
      haccpSensors: clone(seed.HACCP_SENSORS),
      traceBatches: clone(seed.TRACE_BATCHES),
      workerShiftState: {
        "u-alondra": { clockedIn: true, clockInTime: "06:00 AM", gmpChecked: ["gmp-1", "gmp-2", "gmp-3", "gmp-4", "gmp-5"] },
        "u-maryana": { clockedIn: true, clockInTime: "06:02 AM", gmpChecked: ["gmp-1", "gmp-2", "gmp-3", "gmp-4", "gmp-5"] },
        "u-shawn": { clockedIn: true, clockInTime: "06:05 AM", gmpChecked: ["gmp-1", "gmp-2", "gmp-3"] },
        "u-joy": { clockedIn: true, clockInTime: "05:58 AM", gmpChecked: ["gmp-1", "gmp-2", "gmp-3", "gmp-4", "gmp-5"] },
        "u-hassami": { clockedIn: false, clockInTime: null, gmpChecked: ["gmp-1", "gmp-2"] },
        "u-arthur": { clockedIn: true, clockInTime: "06:04 AM", gmpChecked: ["gmp-1", "gmp-2", "gmp-3", "gmp-4"] }
      },
      rev: 1,
      auditLog: [
        { time: "08:00 AM", user: "Jamil Walai", role: "Manager", action: "Approved Daily Production Schedule (Dec 22, 2026)" },
        { time: "08:15 AM", user: "Mary Luong", role: "Supervisor", action: "Started Morning Shift across Lines 1, 2, 3, and 4" },
        { time: "09:15 AM", user: "Millagros Correa", role: "Leader", action: "Verified Orange Juice 500ml bottling efficiency at 95.8%" }
      ]
    };
  }

  let state = loadState();
  let currentUser = loadSession();
  const listeners = new Set();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1 && Array.isArray(parsed.users) && parsed.users.length >= 9) {
          return parsed;
        }
      }
    } catch (_) {}
    return defaultState();
  }

  function getSyncBaseUrl() {
    try {
      const custom = (localStorage.getItem(SYNC_URL_KEY) || "").trim().replace(/\/+$/, "");
      if (custom) return custom;
    } catch (_) {}
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      return "";
    }
    return null;
  }

  function setSyncBaseUrl(url) {
    try {
      const clean = (url || "").trim().replace(/\/+$/, "");
      if (clean) localStorage.setItem(SYNC_URL_KEY, clean);
      else localStorage.removeItem(SYNC_URL_KEY);
    } catch (_) {}
    hydrateFromBackendIfAvailable();
  }

  function saveState() {
    state.rev = (state.rev || 0) + 1;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {}
    syncRemoteBestEffort();
    notify();
  }

  function syncRemoteBestEffort() {
    const base = getSyncBaseUrl();
    if (base === null || !window.__FOODFLOW_BACKEND_AVAILABLE__) return;
    fetch(`${base}/api/state`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state)
    }).catch(() => {});
  }

  let sseSource = null;
  function connectLiveStream(base) {
    if (sseSource) {
      try { sseSource.close(); } catch (_) {}
      sseSource = null;
    }
    if (typeof EventSource === "undefined" || base === null) return;
    try {
      sseSource = new EventSource(`${base}/api/stream`);
      sseSource.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          if (msg && msg.state && (msg.state.rev || 0) > (state.rev || 0)) {
            state = msg.state;
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
            notify();
          }
        } catch (_) {}
      };
    } catch (_) {}
  }

  async function hydrateFromBackendIfAvailable() {
    const base = getSyncBaseUrl();
    if (base === null) {
      window.__FOODFLOW_BACKEND_AVAILABLE__ = false;
      return;
    }
    try {
      const res = await fetch(`${base}/api/health`, { cache: "no-store" });
      if (!res.ok) return;
      const health = await res.json();
      if (health && health.status === "ok") {
        window.__FOODFLOW_BACKEND_AVAILABLE__ = true;
        window.__HARVESTCORE_SERVER_INFO__ = health;
        const stRes = await fetch(`${base}/api/state`, { cache: "no-store" });
        if (stRes.ok) {
          const remote = await stRes.json();
          if (remote && remote.state && Array.isArray(remote.state.downtimeLogs)) {
            state = remote.state;
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
            notify();
          }
        }
        connectLiveStream(base);
      }
    } catch (_) {
      window.__FOODFLOW_BACKEND_AVAILABLE__ = false;
    }
  }

  function loadSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return state.users.find((u) => u.id === parsed.userId) || null;
    } catch (_) {
      return null;
    }
  }

  function setSession(user, remember) {
    currentUser = user;
    try {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
      if (user) {
        const payload = JSON.stringify({ userId: user.id, loginAt: Date.now() });
        if (remember) localStorage.setItem(SESSION_KEY, payload);
        else sessionStorage.setItem(SESSION_KEY, payload);
      }
    } catch (_) {}
    notify();
  }

  function getPermissions(roleOverride) {
    const role = roleOverride || (currentUser ? currentUser.role : "Worker");
    return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.Worker;
  }

  function can(permissionKey) {
    return !!getPermissions()[permissionKey];
  }

  function addAudit(action) {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    state.auditLog.unshift({
      time,
      user: currentUser ? currentUser.name : "System",
      role: currentUser ? currentUser.role : "System",
      action
    });
    if (state.auditLog.length > 50) state.auditLog.pop();
  }

  function addEvent(title, detail, tone = "info") {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    state.recentEvents.unshift({
      id: "ev-" + Date.now(),
      time,
      title,
      detail,
      tone
    });
    if (state.recentEvents.length > 20) state.recentEvents.pop();
  }

  function addNotification(notif) {
    state.notifications.unshift({
      id: "n-" + Date.now(),
      unread: true,
      timeAgo: "Just now",
      ...notif
    });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function notify() {
    listeners.forEach((fn) => {
      try { fn(state, currentUser); } catch (e) { console.error(e); }
    });
  }

  function resetDemoData() {
    const preservedUser = currentUser;
    state = defaultState();
    if (preservedUser) {
      currentUser = state.users.find((u) => u.id === preservedUser.id) || state.users[0];
    }
    saveState();
  }

  function exportCSV(filename, headers, rows) {
    const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Domain Mutators
  function createOrder(payload) {
    const nextNum = 1046 + state.orders.length;
    const id = `PO-2026-${nextNum}`;
    const prod = state.products.find((p) => p.name === payload.product) || state.products[0];
    const line = state.lines.find((l) => l.id === payload.lineId) || state.lines[0];
    const qty = Number(payload.qty) || 5000;
    const order = {
      id,
      product: prod.name,
      qty,
      produced: payload.autoStart ? Math.round(qty * 0.08) : 0,
      unit: payload.unit || prod.unit,
      status: payload.autoStart ? "In Progress" : "Pending",
      priority: payload.priority || "High",
      startDate: payload.startDate || "Dec 23, 2026",
      startTime: "08:00 AM",
      expectedEnd: `${payload.endDate || "Dec 23, 2026"} – 06:00 PM`,
      lineId: line.id,
      lineName: `Line ${line.number}`,
      leader: payload.leader || "Millagros Correa",
      workers: payload.workers && payload.workers.length ? payload.workers : line.workers,
      notes: payload.notes || "Created via HarvestCore ERP Production Planner."
    };
    state.orders.unshift(order);

    // Deduct raw materials proportionally
    if (prod && prod.bomPer1000) {
      const factor = qty / 1000;
      prod.bomPer1000.forEach((b) => {
        const rm = state.rawMaterials.find((r) => r.id === b.materialId);
        if (rm) rm.available = Math.max(0, Math.round(rm.available - b.qty * factor));
      });
    }

    // Add to schedule if space
    state.scheduleBlocks.push({
      id: "sch-" + Date.now(),
      lineId: line.id,
      lineLabel: line.name,
      label: `${prod.name.split(" ")[0]} ${qty.toLocaleString()} ${order.unit}`,
      startDay: Math.min(4, Math.floor(Math.random() * 4)),
      spanDays: 2,
      color: payload.priority === "High" ? "green" : "blue",
      orderId: id,
      lead: order.leader,
      workers: order.workers.join(", ")
    });

    if (payload.autoStart) {
      line.status = "Running";
      line.currentProduct = prod.name;
      line.currentOrderId = id;
    }

    addNotification({
      category: "Production",
      type: "success",
      title: "New Production Order Created",
      summary: `${id} (${prod.name} · ${qty.toLocaleString()} ${order.unit}) assigned to ${line.name}.`,
      orderId: id,
      displayOrderId: id,
      product: prod.name,
      quantity: `${qty.toLocaleString()} ${order.unit}`,
      completionTime: order.expectedEnd,
      line: line.name,
      supervisor: line.supervisor,
      operator: order.workers.join(", "),
      image: prod.image
    });

    addEvent(`New Order ${id}`, `${prod.name} (${qty.toLocaleString()} ${order.unit}) on ${line.name}`, "success");
    addAudit(`Created production order ${id} for ${prod.name}`);
    saveState();
    return order;
  }

  function updateOrderStatus(orderId, newStatus) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    order.status = newStatus;
    if (newStatus === "Completed") order.produced = order.qty;
    if (newStatus === "In Progress" && order.produced === 0) order.produced = Math.round(order.qty * 0.15);
    addEvent(`${orderId} → ${newStatus}`, `${order.product} updated by ${currentUser?.name || "Operator"}`, newStatus === "Cancelled" ? "warning" : "success");
    addAudit(`Changed status of ${orderId} to ${newStatus}`);
    saveState();
  }

  function logOrderOutput(orderId, addedUnits) {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    const add = Math.max(0, Number(addedUnits) || 0);
    order.produced = Math.min(order.qty, order.produced + add);
    if (order.produced >= order.qty) {
      order.status = "Completed";
      addNotification({
        category: "Production",
        type: "success",
        title: "Production Order Completed",
        summary: `${order.id} (${order.product}) reached 100% completion.`,
        orderId: order.id,
        displayOrderId: order.id,
        product: order.product,
        quantity: `${order.qty.toLocaleString()} ${order.unit}`,
        completionTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        line: order.lineName,
        supervisor: "Mary Luong",
        operator: currentUser?.name || "Operator",
        image: "assets/images/line-beverage.jpg"
      });
    } else if (order.status === "Pending" || order.status === "Planned") {
      order.status = "In Progress";
    }
    const line = state.lines.find((l) => l.id === order.lineId);
    if (line && order.qty > 0) {
      line.progress = Math.min(100, Math.round((order.produced / order.qty) * 100));
    }
    addEvent(`Output Logged · ${order.id}`, `+${add.toLocaleString()} ${order.unit} logged by ${currentUser?.name || "Operator"}`, "success");
    addAudit(`Logged +${add} ${order.unit} on ${order.id}`);
    saveState();
  }

  function updateLineStatus(lineId, status, reason, downtimeCategory, minutesEst) {
    const line = state.lines.find((l) => l.id === lineId);
    if (!line) return;
    line.status = status;
    if (status === "Stopped") line.speed = 0;
    else if (status === "Paused") line.speed = Math.round(line.capacity * 0.35);
    else if (status === "Running" && line.speed < 60) line.speed = Math.round(line.capacity * 0.82);

    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    if (status === "Paused" || status === "Stopped" || status === "Maintenance") {
      state.downtimeLogs.unshift({
        id: "dt-" + Date.now(),
        lineId: line.id,
        lineName: line.name,
        reason: downtimeCategory || "Mechanical Adjustment",
        minutes: Number(minutesEst) || 15,
        time,
        reportedBy: currentUser?.name || "Supervisor",
        approvedBy: "Mary Luong",
        notes: reason || `Line ${status.toLowerCase()} by ${currentUser?.name || "Supervisor"}`
      });
    }

    line.recentActivity.unshift({
      time,
      title: `Line ${status.toLowerCase()}${downtimeCategory ? ` · ${downtimeCategory}` : ""}`,
      detail: `${reason || "Manual status change"} · By ${currentUser?.name || "Supervisor"}`,
      tone: status === "Running" ? "success" : status === "Paused" ? "warning" : "danger"
    });
    addEvent(`${line.name}: ${status}`, `${downtimeCategory ? downtimeCategory + " — " : ""}${reason || "Updated by " + (currentUser?.name || "Supervisor")}`, status === "Running" ? "success" : "warning");
    addAudit(`Set ${line.name} status to ${status}${downtimeCategory ? ` (${downtimeCategory})` : ""}`);
    saveState();
  }

  function computeOEE() {
    const totalScheduledMins = state.lines.length * 480;
    const totalDowntimeMins = (state.downtimeLogs || []).reduce((sum, d) => sum + (Number(d.minutes) || 0), 0);
    const availability = Math.max(70, Math.min(99.5, ((totalScheduledMins - totalDowntimeMins) / totalScheduledMins) * 100));
    const avgPerf = state.lines.reduce((s, l) => s + Math.min(100, (l.speed / Math.max(1, l.capacity)) * 116), 0) / Math.max(1, state.lines.length);
    const performance = Math.max(75, Math.min(99.2, avgPerf));
    const approved = state.qcInspections.filter((q) => q.status === "Approved").length;
    const totalQC = Math.max(1, state.qcInspections.length);
    const quality = Math.max(92, Math.min(99.8, 95.5 + (approved / totalQC) * 3.8));
    const oee = (availability * performance * quality) / 10000;
    return {
      availability: Number(availability.toFixed(1)),
      performance: Number(performance.toFixed(1)),
      quality: Number(quality.toFixed(1)),
      oee: Number(oee.toFixed(1)),
      totalDowntimeMins
    };
  }

  function toggleWorkerClock(userId) {
    state.workerShiftState = state.workerShiftState || {};
    const cur = state.workerShiftState[userId] || { clockedIn: false, clockInTime: null, gmpChecked: [] };
    cur.clockedIn = !cur.clockedIn;
    cur.clockInTime = cur.clockedIn ? new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;
    state.workerShiftState[userId] = cur;
    const u = state.users.find((x) => x.id === userId);
    addEvent(
      `${u?.name || "Operator"} ${cur.clockedIn ? "Clocked In" : "Clocked Out"}`,
      `${u?.assignedLine || "Floor"} · ${cur.clockInTime || "Shift Ended"}`,
      cur.clockedIn ? "success" : "info"
    );
    addAudit(`${u?.name || "Operator"} ${cur.clockedIn ? "clocked in" : "clocked out"}`);
    saveState();
    return cur.clockedIn;
  }

  function toggleGMPItem(userId, itemId) {
    state.workerShiftState = state.workerShiftState || {};
    const cur = state.workerShiftState[userId] || { clockedIn: true, clockInTime: "06:00 AM", gmpChecked: [] };
    const idx = cur.gmpChecked.indexOf(itemId);
    if (idx >= 0) cur.gmpChecked.splice(idx, 1);
    else cur.gmpChecked.push(itemId);
    state.workerShiftState[userId] = cur;
    saveState();
  }

  function escalateFloorIssue({ category, lineName, details }) {
    const sender = currentUser?.name || "Operator";
    addNotification({
      category: category === "Quality Concern" ? "Quality" : category === "Low Raw Material" ? "Inventory" : "Production",
      type: category === "Safety / Spill" || category === "Mechanical Jam" ? "danger" : "warning",
      title: `Floor Escalation: ${category}`,
      summary: `${sender} on ${lineName}: ${details}`,
      orderId: state.orders[0]?.id || "PO-2026-1045",
      displayOrderId: `ESC-${String(Date.now()).slice(-4)}`,
      product: lineName,
      quantity: "Immediate Floor Attention",
      completionTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      line: lineName,
      supervisor: "Mary Luong & Millagros Correa Notified",
      operator: sender,
      image: "assets/images/line-beverage.jpg"
    });
    addEvent(`Supervisor Called · ${lineName}`, `${category} reported by ${sender} — Mary Luong alerted`, "danger");
    addAudit(`Escalated floor issue (${category}) on ${lineName}`);
    saveState();
  }

  function createShiftHandover(payload) {
    const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const entry = {
      id: "sh-" + Date.now(),
      date: "Dec 22, 2026",
      shift: payload.shift || "Afternoon Shift (02:00 PM – 10:00 PM)",
      leader: currentUser?.name || "Millagros Correa",
      supervisor: "Mary Luong",
      manager: "Jamil Walai",
      totalUnits: Number(payload.totalUnits) || 28400,
      scrapKg: Number(payload.scrapKg) || 28,
      oee: computeOEE().oee,
      highlights: payload.highlights || "Shift handover logged.",
      openIssues: payload.openIssues || "No unresolved blockers.",
      leaderSignedAt: `Dec 22, 2026 · ${nowTime}`,
      supervisorSignedAt: null,
      supervisorSigCode: null,
      managerApprovedAt: null,
      managerSigCode: null,
      status: "Pending Supervisor"
    };
    state.shiftHandovers.unshift(entry);
    addEvent("Shift Handover Submitted", `${entry.shift} logged by ${entry.leader}`, "info");
    addAudit(`Submitted shift handover (${entry.shift})`);
    saveState();
    return entry;
  }

  function signShiftHandover(id, level) {
    const sh = state.shiftHandovers.find((x) => x.id === id);
    if (!sh) return;
    const now = new Date();
    const stamp = `Dec 22, 2026 · ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    const initials = (currentUser?.initials || "HC").toUpperCase();
    const code = `SIG-${initials}-${String(Date.now()).slice(-6)}`;
    if (level === "supervisor") {
      sh.supervisor = currentUser?.name || "Mary Luong";
      sh.supervisorSignedAt = stamp;
      sh.supervisorSigCode = code;
      sh.status = "Supervisor Signed";
    } else if (level === "manager") {
      sh.manager = currentUser?.name || "Jamil Walai";
      sh.managerApprovedAt = stamp;
      sh.managerSigCode = code;
      sh.status = "Manager Approved";
    }
    addEvent(`Handover ${sh.status}`, `${sh.shift} signed (${code})`, "success");
    addAudit(`Digitally signed shift handover ${id} (${code})`);
    saveState();
  }

  function moveScheduleBlock(blockId, newLineId, newStartDay, newSpan) {
    const blk = state.scheduleBlocks.find((b) => b.id === blockId);
    if (!blk) return;
    if (newLineId) {
      const ln = state.lines.find((l) => l.id === newLineId);
      if (ln) {
        blk.lineId = ln.id;
        blk.lineLabel = ln.name;
      }
    }
    if (typeof newStartDay === "number") {
      blk.startDay = Math.max(0, Math.min(6, newStartDay));
    }
    if (typeof newSpan === "number") {
      blk.spanDays = Math.max(1, Math.min(7 - blk.startDay, newSpan));
    } else if (blk.startDay + blk.spanDays > 7) {
      blk.startDay = Math.max(0, 7 - blk.spanDays);
    }
    addAudit(`Rescheduled ${blk.label} on ${blk.lineLabel} (Day ${blk.startDay + 1})`);
    saveState();
  }

  function getScheduleConflicts() {
    const conflicts = [];
    state.lines.forEach((line) => {
      const blocks = state.scheduleBlocks.filter((b) => b.lineId === line.id);
      for (let i = 0; i < blocks.length; i++) {
        for (let j = i + 1; j < blocks.length; j++) {
          const a = blocks[i];
          const b = blocks[j];
          const aEnd = a.startDay + a.spanDays;
          const bEnd = b.startDay + b.spanDays;
          if (a.startDay < bEnd && b.startDay < aEnd) {
            conflicts.push({
              type: "overlap",
              lineId: line.id,
              lineName: line.name,
              blockA: a,
              blockB: b,
              message: `${line.name}: "${a.label}" overlaps with "${b.label}"`
            });
          }
        }
      }
    });
    const lowRm = state.rawMaterials.filter((m) => m.available < m.minStock);
    lowRm.forEach((rm) => {
      conflicts.push({
        type: "material",
        materialId: rm.id,
        message: `Raw Material Shortage Risk: ${rm.name} is at ${rm.available.toLocaleString()} ${rm.unit} (Min ${rm.minStock.toLocaleString()} ${rm.unit})`
      });
    });
    return conflicts;
  }

  function autoResolveScheduleConflicts() {
    let fixed = 0;
    state.lines.forEach((line) => {
      const blocks = state.scheduleBlocks.filter((b) => b.lineId === line.id).sort((a, b) => a.startDay - b.startDay);
      let cursor = 0;
      blocks.forEach((b) => {
        if (b.startDay < cursor) {
          b.startDay = Math.min(6, cursor);
          if (b.startDay + b.spanDays > 7) b.spanDays = Math.max(1, 7 - b.startDay);
          fixed++;
        }
        cursor = b.startDay + b.spanDays;
      });
    });
    if (fixed > 0) {
      addAudit(`Auto-resolved ${fixed} Gantt schedule overlap(s)`);
      saveState();
    }
    return fixed;
  }

  function simulateHACCPDrift(lineId) {
    const s = state.haccpSensors.find((x) => x.lineId === lineId) || state.haccpSensors[1];
    if (!s) return;
    s.currentTemp = Number((s.maxSafe + 2.4).toFixed(1));
    s.status = "Alert";
    s.lastCheck = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    addNotification({
      category: "Quality",
      type: "danger",
      title: `HACCP Thermal Excursion — ${s.lineName}`,
      summary: `${s.zone} reached ${s.currentTemp}${s.unit} (Safe band: ${s.minSafe}–${s.maxSafe}${s.unit}). Immediate check required.`,
      orderId: "PO-2026-1037",
      displayOrderId: "HACCP-ALERT",
      product: s.zone,
      quantity: `${s.currentTemp}${s.unit}`,
      completionTime: s.lastCheck,
      line: s.lineName,
      supervisor: "Mary Luong",
      operator: "Auto-Sensor Trigger",
      image: "assets/images/line-dairy.jpg"
    });
    addEvent(`HACCP Alert · ${s.lineName}`, `Temp drifted to ${s.currentTemp}${s.unit} (Max ${s.maxSafe}${s.unit})`, "danger");
    addAudit(`HACCP thermal alert triggered on ${s.lineName} (${s.currentTemp}${s.unit})`);
    saveState();
  }

  function stabilizeHACCP(lineId) {
    const s = state.haccpSensors.find((x) => x.lineId === lineId);
    if (!s) return;
    s.currentTemp = Number(((s.minSafe + s.maxSafe) / 2).toFixed(1));
    s.status = "In Spec";
    s.lastCheck = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    addEvent(`HACCP Restored · ${s.lineName}`, `Corrective action logged by ${currentUser?.name} (${s.currentTemp}${s.unit})`, "success");
    addAudit(`Logged HACCP corrective action & restored ${s.lineName}`);
    saveState();
  }

  function setLineSpeed(lineId, newSpeed) {
    const line = state.lines.find((l) => l.id === lineId);
    if (!line) return;
    line.speed = Math.max(0, Math.min(line.capacity, Number(newSpeed) || 0));
    line.efficiency = Number((84 + (line.speed / line.capacity) * 14.2).toFixed(1));
    addAudit(`Adjusted ${line.name} target speed to ${line.speed} pcs/min`);
    saveState();
  }

  function scheduleMaintenance(lineId, dateStr, note) {
    const line = state.lines.find((l) => l.id === lineId);
    if (!line) return;
    line.nextMaintenance = dateStr;
    line.maintenanceCountdown = "Scheduled";
    state.upcomingActivities.unshift({
      id: "act-" + Date.now(),
      title: `${line.shortName} Maintenance`,
      time: `${dateStr} – 09:00 AM`,
      status: "Scheduled",
      owner: currentUser?.name || "Mary Luong",
      tone: "success"
    });
    addEvent(`${line.name} Maintenance Scheduled`, `${dateStr} · ${note || "Preventive inspection"}`, "info");
    addAudit(`Scheduled maintenance for ${line.name} on ${dateStr}`);
    saveState();
  }

  function markNotificationRead(id) {
    const n = state.notifications.find((x) => x.id === id);
    if (n && n.unread) {
      n.unread = false;
      saveState();
    }
  }

  function markAllNotificationsRead() {
    state.notifications.forEach((n) => (n.unread = false));
    addAudit("Marked all notifications as read");
    saveState();
  }

  function restockMaterial(materialId, qtyAdd) {
    const rm = state.rawMaterials.find((r) => r.id === materialId);
    if (!rm) return;
    rm.available += Math.max(0, Number(qtyAdd) || 0);
    addEvent(`Restocked ${rm.name}`, `+${Number(qtyAdd).toLocaleString()} ${rm.unit} added by ${currentUser?.name}`, "success");
    addAudit(`Restocked ${rm.name} (+${qtyAdd} ${rm.unit})`);
    saveState();
  }

  function updateQCStatus(qcId, status) {
    const q = state.qcInspections.find((x) => x.id === qcId);
    if (!q) return;
    q.status = status;
    q.approver = currentUser?.name || "Mary Luong";
    addEvent(`QC ${q.batch} ${status}`, `${q.product} reviewed by ${q.approver}`, status === "Approved" ? "success" : "warning");
    addAudit(`Set QC ${qcId} (${q.batch}) to ${status}`);
    saveState();
  }

  function addQCInspection(payload) {
    const qc = {
      id: "QC-2026-" + (506 + state.qcInspections.length),
      batch: payload.batch || "Batch #B-" + Math.floor(4600 + Math.random() * 300),
      product: payload.product,
      line: payload.line,
      inspector: currentUser?.name || "Operator",
      approver: can("canApproveQC") ? currentUser.name : "Pending Review",
      ph: payload.ph || "4.10",
      temp: payload.temp || "4.5°C",
      micro: payload.micro || "Pass (0 CFU)",
      status: can("canApproveQC") ? "Approved" : "Pending",
      date: "Just now"
    };
    state.qcInspections.unshift(qc);
    addEvent(`QC Sample Logged · ${qc.batch}`, `${qc.product} by ${qc.inspector}`, "info");
    addAudit(`Logged QC inspection ${qc.id} for ${qc.batch}`);
    saveState();
  }

  function addUser(userPayload) {
    const parts = userPayload.name.trim().split(/\s+/);
    const initials = parts.map((p) => p[0]).join("").slice(0, 2).toUpperCase() || "FF";
    const newUser = {
      id: "u-" + Date.now(),
      name: userPayload.name.trim(),
      username: userPayload.username.trim().toLowerCase(),
      employeeId: "EMP-" + (107 + state.users.length),
      email: `${userPayload.username.trim().toLowerCase()}@harvestcore.erp`,
      password: userPayload.password || "Worker@2026",
      role: userPayload.role || "Worker",
      title: userPayload.title || "Production Operator",
      department: userPayload.department || "Production Operations",
      shift: userPayload.shift || "Morning Shift (06:00 AM – 02:00 PM)",
      assignedLine: userPayload.assignedLine || "Line 1 – Beverage",
      status: "Active",
      efficiency: 95.0,
      avatarBg: "linear-gradient(135deg, #1E5631, #3FA660)",
      initials,
      phone: "+1 (555) 201-8899"
    };
    state.users.push(newUser);
    addAudit(`Created user account ${newUser.name} (${newUser.role})`);
    saveState();
    return newUser;
  }

  function updateUserRole(userId, newRole, newLine) {
    const u = state.users.find((x) => x.id === userId);
    if (!u) return;
    u.role = newRole;
    if (newLine) u.assignedLine = newLine;
    if (currentUser && currentUser.id === u.id) currentUser = u;
    addAudit(`Updated ${u.name} role to ${newRole}`);
    saveState();
  }

  function tickLiveTelemetry() {
    if (!state.liveTelemetry) return;
    state.lines.forEach((line) => {
      if (line.status === "Running") {
        const jitter = Math.round((Math.random() - 0.46) * 4);
        line.speed = Math.max(Math.round(line.capacity * 0.65), Math.min(line.capacity, line.speed + jitter));
        line.efficiency = Number(Math.max(88.5, Math.min(99.2, line.efficiency + (Math.random() - 0.48) * 0.35)).toFixed(1));
        const series = line.perfSeries["1h"];
        series.shift();
        series.push(line.speed);
      }
    });
    // Slightly advance one active order in memory without spamming localStorage on every tick
    const active = state.orders.find((o) => o.status === "In Progress" && o.produced < o.qty);
    if (active) {
      active.produced = Math.min(active.qty, active.produced + Math.round(12 + Math.random() * 18));
    }
  }

  return {
    getState: () => state,
    getUser: () => currentUser,
    setSession,
    getPermissions,
    can,
    subscribe,
    saveState,
    hydrateFromBackendIfAvailable,
    resetDemoData,
    exportCSV,
    setFactory(id) {
      state.factoryId = id;
      addAudit(`Switched active factory to ${id}`);
      saveState();
    },
    setLanguage(lang) {
      state.language = lang;
      saveState();
    },
    setTheme(theme) {
      state.theme = theme;
      document.documentElement.setAttribute("data-theme", theme);
      saveState();
    },
    toggleTelemetry(val) {
      state.liveTelemetry = !!val;
      saveState();
    },
    createOrder,
    updateOrderStatus,
    logOrderOutput,
    updateLineStatus,
    setLineSpeed,
    scheduleMaintenance,
    markNotificationRead,
    markAllNotificationsRead,
    restockMaterial,
    updateQCStatus,
    addQCInspection,
    addUser,
    updateUserRole,
    addAudit,
    tickLiveTelemetry,
    computeOEE,
    toggleWorkerClock,
    toggleGMPItem,
    escalateFloorIssue,
    createShiftHandover,
    signShiftHandover,
    moveScheduleBlock,
    getScheduleConflicts,
    autoResolveScheduleConflicts,
    simulateHACCPDrift,
    stabilizeHACCP,
    getSyncBaseUrl,
    setSyncBaseUrl,
    ROLE_PERMISSIONS
  };
})();
