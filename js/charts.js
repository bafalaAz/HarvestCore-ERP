/* FoodFlow ERP — Animated SVG Charts (Sparklines, Bar+Target Combo, Donuts, Line Trends & Radial Rings) */

window.FoodFlowCharts = (function () {
  let uidCounter = 1;
  function uid(prefix) {
    return `${prefix}-${uidCounter++}`;
  }

  function sparkline(values, color = "#2F8E4E") {
    const id = uid("spk");
    const w = 240;
    const h = 46;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const pts = values.map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - 6 - ((v - min) / span) * (h - 16);
      return [x, y];
    });
    const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const areaD = `${lineD} L${w},${h} L0,${h} Z`;

    return `
      <svg class="kpi-sparkline" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${color}" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        <path d="${areaD}" fill="url(#${id})" class="chart-area-fade"/>
        <path d="${lineD}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="chart-line-draw" style="--stroke-len:320;"/>
      </svg>
    `;
  }

  // Bar + Target Line Chart (Dashboard Screen 2)
  function barTargetCombo({ labels, production, target }) {
    const w = 560;
    const h = 215;
    const padL = 44;
    const padR = 16;
    const padT = 16;
    const padB = 30;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;
    const maxVal = Math.max(...production, ...target) * 1.14;
    const yTicks = [0, 0.25, 0.5, 0.75, 1];
    const stepX = innerW / labels.length;
    const barW = Math.min(34, stepX * 0.44);

    const fmt = (v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${Math.round(v)}`);
    const yOf = (val) => padT + innerH - (val / maxVal) * innerH;

    const linePts = target.map((v, i) => [padL + stepX * i + stepX / 2, yOf(v)]);
    const linePath = linePts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;overflow:visible;">
        ${yTicks
          .map((t) => {
            const val = maxVal * t;
            const y = yOf(val);
            return `
              <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--ff-divider)" stroke-dasharray="${t === 0 ? "" : "3 3"}"/>
              <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="var(--ff-text-muted)" font-weight="600">${fmt(val)}</text>
            `;
          })
          .join("")}
        ${production
          .map((val, i) => {
            const cx = padL + stepX * i + stepX / 2;
            const y = yOf(val);
            const bh = padT + innerH - y;
            const tip = `<strong>${labels[i]}</strong><br/>Production: ${val.toLocaleString()} kg<br/>Target: ${target[i].toLocaleString()} kg`;
            return `
              <rect
                x="${cx - barW / 2}"
                y="${y}"
                width="${barW}"
                height="${Math.max(2, bh)}"
                rx="6"
                fill="#8AD4A2"
                class="chart-bar-grow"
                style="animation-delay:${i * 55}ms;cursor:pointer;"
                data-tooltip="${tip}"
              />
              <text x="${cx}" y="${h - 8}" text-anchor="middle" font-size="11" fill="var(--ff-text-secondary)" font-weight="600">${labels[i]}</text>
            `;
          })
          .join("")}
        <path d="${linePath}" fill="none" stroke="#1E5631" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="chart-line-draw" style="--stroke-len:760;"/>
        ${linePts
          .map((p, i) => {
            const tip = `<strong>${labels[i]} Target</strong><br/>${target[i].toLocaleString()} kg`;
            return `<circle cx="${p[0]}" cy="${p[1]}" r="4.2" fill="#1E5631" stroke="#FFFFFF" stroke-width="1.8" style="cursor:pointer;" data-tooltip="${tip}"/>`;
          })
          .join("")}
      </svg>
    `;
  }

  // Animated Donut Chart (Dashboard Inventory, Production Management, Line Details)
  function donut({ segments, centerValue, centerLabel, size = 136, strokeWidth = 15 }) {
    const r = (size - strokeWidth) / 2;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    return `
      <div style="position:relative;width:${size}px;height:${size}px;flex-shrink:0;">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--ff-bg-subtle)" stroke-width="${strokeWidth}"/>
          ${segments
            .map((seg) => {
              const len = (seg.value / 100) * circ;
              const dash = `${Math.max(0, len - 2)} ${circ}`;
              const curOffset = -offset;
              offset += len;
              return `
                <circle
                  cx="${size / 2}"
                  cy="${size / 2}"
                  r="${r}"
                  fill="none"
                  stroke="${seg.color}"
                  stroke-width="${strokeWidth}"
                  stroke-dasharray="${dash}"
                  stroke-dashoffset="${curOffset}"
                  stroke-linecap="round"
                  style="transition:stroke-dasharray 750ms var(--ease-spring), stroke-dashoffset 750ms var(--ease-spring);cursor:pointer;"
                  data-tooltip="<strong>${seg.label}</strong>: ${seg.value}%"
                />
              `;
            })
            .join("")}
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;pointer-events:none;">
          <strong class="tabular-nums" style="font-size:${size > 120 ? 22 : 18}px;font-weight:800;color:var(--ff-text-primary);line-height:1.1;">${centerValue}</strong>
          <span style="font-size:11px;font-weight:600;color:var(--ff-text-secondary);margin-top:2px;">${centerLabel}</span>
        </div>
      </div>
    `;
  }

  // Dual / Single Smooth Line + Area Chart (Line Details Real-Time, Monitoring Trend, Forecast)
  function lineTrend({ labels, series, unit = "pcs/min", height = 188, maxOverride }) {
    const id = uid("ln");
    const w = 540;
    const h = height;
    const padL = 42;
    const padR = 16;
    const padT = 18;
    const padB = 26;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const allVals = series.flatMap((s) => s.values);
    const maxVal = maxOverride || Math.max(...allVals) * 1.18 || 100;
    const yTicks = [0, 0.33, 0.66, 1];
    const xOf = (i, len) => padL + (i / Math.max(1, len - 1)) * innerW;
    const yOf = (v) => padT + innerH - (v / maxVal) * innerH;
    const fmt = (v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : `${Math.round(v)}`);

    const primary = series[0];
    const primaryPts = primary.values.map((v, i) => [xOf(i, primary.values.length), yOf(v)]);
    const primaryPath = primaryPts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    const areaPath = `${primaryPath} L${primaryPts[primaryPts.length - 1][0].toFixed(1)},${padT + innerH} L${primaryPts[0][0].toFixed(1)},${padT + innerH} Z`;

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;overflow:visible;">
        <defs>
          <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${primary.color || "#1E5631"}" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="${primary.color || "#1E5631"}" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${yTicks
          .map((t) => {
            const val = maxVal * t;
            const y = yOf(val);
            return `
              <line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--ff-divider)" stroke-dasharray="${t === 0 ? "" : "3 3"}"/>
              <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="var(--ff-text-muted)" font-weight="600">${fmt(val)}</text>
            `;
          })
          .join("")}
        <path d="${areaPath}" fill="url(#${id})" class="chart-area-fade"/>
        ${series
          .map((s) => {
            const pts = s.values.map((v, i) => [xOf(i, s.values.length), yOf(v)]);
            const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
            return `
              <path
                d="${d}"
                fill="none"
                stroke="${s.color}"
                stroke-width="${s.dashed ? 2 : 2.6}"
                stroke-dasharray="${s.dashed ? "5 4" : ""}"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="${s.dashed ? "" : "chart-line-draw"}"
                style="--stroke-len:780;"
              />
              ${pts
                .map((p, i) => {
                  const lbl = labels[i] || `#${i + 1}`;
                  const tip = `<strong>${s.name} · ${lbl}</strong><br/>${s.values[i].toLocaleString()} ${unit}`;
                  return `<circle cx="${p[0]}" cy="${p[1]}" r="${s.dashed ? 3 : 4}" fill="${s.color}" stroke="#FFFFFF" stroke-width="1.6" style="cursor:pointer;" data-tooltip="${tip}"/>`;
                })
                .join("")}
            `;
          })
          .join("")}
        ${labels
          .map((lbl, i) => {
            if (labels.length > 8 && i % 2 !== 0 && i !== labels.length - 1) return "";
            const x = xOf(i, labels.length);
            return `<text x="${x}" y="${h - 6}" text-anchor="middle" font-size="10.5" fill="var(--ff-text-muted)" font-weight="600">${lbl}</text>`;
          })
          .join("")}
      </svg>
    `;
  }

  // Mini Resource Radial Ring (Screen 7 Resource Availability)
  function radialRing(percent, label, color = "#1E5631") {
    const size = 78;
    const sw = 8;
    const r = (size - sw) / 2;
    const circ = 2 * Math.PI * r;
    const offset = circ - (percent / 100) * circ;
    return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px;">
        <div style="position:relative;width:${size}px;height:${size}px;">
          <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg);">
            <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--ff-bg-subtle)" stroke-width="${sw}"/>
            <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="transition:stroke-dashoffset 800ms var(--ease-spring);"/>
          </svg>
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;">
            <strong class="tabular-nums" style="font-size:15px;font-weight:800;">${percent}%</strong>
          </div>
        </div>
        <span style="font-size:11.5px;font-weight:700;color:var(--ff-text-secondary);text-align:center;">${label}</span>
      </div>
    `;
  }

  // Deterministic crisp QR Matrix SVG Generator (offline-ready for Pallet Labels & Mobile Connect)
  function qrSvg(text, size = 126) {
    const str = String(text || "HARVESTCORE-ERP");
    const cells = 21;
    const grid = Array.from({ length: cells }, () => Array(cells).fill(false));

    function drawFinder(r0, c0) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner;
        }
      }
    }
    drawFinder(0, 0);
    drawFinder(0, cells - 7);
    drawFinder(cells - 7, 0);

    // Timing patterns
    for (let i = 8; i < cells - 8; i++) {
      grid[6][i] = i % 2 === 0;
      grid[i][6] = i % 2 === 0;
    }

    // Deterministic data bit fill from input text
    let seed = 2166136261;
    for (let i = 0; i < str.length; i++) {
      seed ^= str.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= cells - 8;
        const inBotLeft = r >= cells - 8 && c < 8;
        if (inTopLeft || inTopRight || inBotLeft || r === 6 || c === 6) continue;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        grid[r][c] = (seed & 7) < 4;
      }
    }

    const pad = 2;
    const total = cells + pad * 2;
    let rects = "";
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        if (grid[r][c]) {
          rects += `<rect x="${c + pad}" y="${r + pad}" width="1.02" height="1.02" rx="0.12" fill="#13251B"/>`;
        }
      }
    }
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" style="background:#FFFFFF;border-radius:10px;border:1px solid var(--ff-border);display:block;" aria-label="QR Code for ${str}">
        <rect width="${total}" height="${total}" fill="#FFFFFF"/>
        ${rects}
      </svg>
    `;
  }

  // Downtime Pareto Horizontal Bar Chart
  function paretoBars(downtimeLogs) {
    const grouped = {};
    (downtimeLogs || []).forEach((d) => {
      grouped[d.reason] = (grouped[d.reason] || 0) + (Number(d.minutes) || 0);
    });
    const entries = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((s, e) => s + e[1], 0) || 1;
    const maxVal = entries[0]?.[1] || 1;
    let cum = 0;

    return `
      <div style="display:flex;flex-direction:column;gap:11px;">
        ${entries
          .map(([reason, mins], idx) => {
            cum += mins;
            const pct = Math.round((mins / total) * 100);
            const cumPct = Math.round((cum / total) * 100);
            const wPct = Math.round((mins / maxVal) * 100);
            const barColor = idx === 0 ? "#D93025" : idx === 1 ? "#E59500" : "#1E5631";
            return `
              <div data-tooltip="<strong>${reason}</strong><br/>${mins} min lost (${pct}% of downtime)<br/>Cumulative Pareto: ${cumPct}%">
                <div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px;">
                  <strong style="color:var(--ff-text-primary);">${reason}</strong>
                  <span class="tabular-nums" style="color:var(--ff-text-secondary);font-weight:700;">${mins}m <span style="color:var(--ff-text-muted);font-weight:500;">(${pct}% · Σ${cumPct}%)</span></span>
                </div>
                <div class="progress-track" style="height:9px;">
                  <div class="progress-fill" style="width:${wPct}%;background:${barColor};"></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  // HACCP Live Safe-Zone Temperature Gauge
  function thermalGauge(sensor) {
    const span = (sensor.maxSafe - sensor.minSafe) * 2.2 || 10;
    const low = sensor.minSafe - (sensor.maxSafe - sensor.minSafe) * 0.6;
    const posPct = Math.max(4, Math.min(96, ((sensor.currentTemp - low) / span) * 100));
    const safeStart = Math.max(0, ((sensor.minSafe - low) / span) * 100);
    const safeWidth = Math.min(100 - safeStart, ((sensor.maxSafe - sensor.minSafe) / span) * 100);
    const isAlert = sensor.currentTemp < sensor.minSafe || sensor.currentTemp > sensor.maxSafe;

    return `
      <div class="haccp-gauge-card ${isAlert ? "haccp-alert" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
          <div>
            <div style="font-weight:800;font-size:13px;">${sensor.lineName}</div>
            <div style="font-size:11.5px;color:var(--ff-text-muted);">${sensor.zone}</div>
          </div>
          <span class="status-badge ${isAlert ? "status-critical" : "status-running"}">${isAlert ? "Excursion" : "In Spec"}</span>
        </div>
        <div style="display:flex;align-items:baseline;justify-content:space-between;margin:8px 0 6px;">
          <strong class="tabular-nums" style="font-size:22px;font-weight:800;color:${isAlert ? "var(--ff-danger)" : "var(--ff-text-primary)"};">${sensor.currentTemp}${sensor.unit}</strong>
          <span class="tabular-nums" style="font-size:11.5px;color:var(--ff-text-secondary);">Safe: ${sensor.minSafe}–${sensor.maxSafe}${sensor.unit} · RH ${sensor.humidity}</span>
        </div>
        <div class="thermal-bar-track">
          <div class="thermal-safe-zone" style="left:${safeStart}%;width:${safeWidth}%;"></div>
          <div class="thermal-needle ${isAlert ? "alert" : ""}" style="left:${posPct}%;"></div>
        </div>
      </div>
    `;
  }

  return {
    sparkline,
    barTargetCombo,
    donut,
    lineTrend,
    radialRing,
    qrSvg,
    paretoBars,
    thermalGauge
  };
})();
