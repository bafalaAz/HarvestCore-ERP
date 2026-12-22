# HarvestCore ERP — Food Manufacturing & Production Operations Suite

![Zero Dependencies](https://img.shields.io/badge/Frontend-Zero%20Deps%20PWA-2F8E4E?style=flat-square&labelColor=13251B)
![Platforms](https://img.shields.io/badge/Platforms-macOS%20%7C%20Windows%20%7C%20Linux%20%7C%20iOS%20%7C%20Android%20%7C%20Web-1E5631?style=flat-square&labelColor=13251B)
![Live Sync](https://img.shields.io/badge/Realtime-SQLite%20%2B%20SSE%20Sync-2B7DE9?style=flat-square&labelColor=13251B)
![RBAC](https://img.shields.io/badge/Security-Username%2FPassword%20%2B%204--Tier%20RBAC-6B21A8?style=flat-square&labelColor=13251B)
![License: MIT](https://img.shields.io/badge/License-MIT-eceae0?style=flat-square&labelColor=13251B)

**HarvestCore ERP** is an end-to-end, cross-platform **Food Manufacturing & Production Operations ERP** built for **macOS, Windows, Linux, Android, iPhone (iOS), and Web**. It features username/password authentication with 4-tier Role-Based Access Control (RBAC), smooth spring animations, live telemetry charts, drag-and-drop Gantt scheduling, true OEE & downtime Pareto analytics, worker floor kiosk mode, digital shift handovers, QR batch traceability with printable pallet labels, and live HACCP cold-chain thermal monitoring.

> **Live Public Web Demo (GitHub Pages):** [https://bafalaaz.github.io/HarvestCore-ERP/](https://bafalaaz.github.io/HarvestCore-ERP/)

---

## Visual Showcase

### 1. Executive Dashboard
Personalized role-aware dashboard featuring animated KPI sparklines, `Daily / Weekly / Monthly` Production vs. Target combo charts, real-time line statuses with Supervisor & Shift Leader assignments, Recent Alerts triage, and exact 100% Inventory Summary donut analytics.

![HarvestCore ERP Executive Dashboard](screenshots/dashboard-overview.png)

### 2. Live Production Monitoring & HACCP Cold-Chain Compliance
Real-time floor monitoring with `Camera 1–4` live production feed switching, Output vs. Target telemetry trend, live Critical Control Point (CCP) temperature safe-zone gauges across Lines 1–4, simulated thermal excursion escalation, and 1-click printable **FDA / HACCP Shift Compliance Reports**.

![HarvestCore ERP Live Monitoring & HACCP Gauges](screenshots/live-monitoring-haccp.png)

---

## Test Accounts (Username & Password Authentication)

All 9 plant accounts authenticate with **Username (or Employee ID / Email / Full Name) + Password** with enforced Role-Based Access Control:

| Full Name | Role | Username | Employee ID | Password | Assigned Line |
|---|---|---|---|---|---|
| **Jamil Walai** | **Manager** | `jamil.walai` | `EMP-001` | `Manager@2026` | All Lines (Full Admin, Finance & HR) |
| **Mary Luong** | **Supervisor** | `mary.luong` | `EMP-002` | `Supervisor@2026` | Line 1 – Line 4 (Lines, Orders, Maintenance, QC) |
| **Millagros Correa** | **Leader** | `millagros.correa` | `EMP-003` | `Leader@2026` | Line 1 – Beverage (Shift Leadership & Handover) |
| **Alondra Ochoa** | **Worker** | `alondra.ochoa` | `EMP-101` | `Worker@2026` | Line 1 – Beverage |
| **Maryana Ochoa** | **Worker** | `maryana.ochoa` | `EMP-102` | `Worker@2026` | Line 1 – Beverage |
| **Shawn Pickens** | **Worker** | `shawn.pickens` | `EMP-103` | `Worker@2026` | Line 2 – Dairy |
| **Joy Ronquillo** | **Worker** | `joy.ronquillo` | `EMP-104` | `Worker@2026` | Line 3 – Bakery |
| **Hassami Baga** | **Worker** | `hassami.baga` | `EMP-105` | `Worker@2026` | Line 3 – Bakery |
| **Arthur Ganzon** | **Worker** | `arthur.ganzon` | `EMP-106` | `Worker@2026` | Line 4 – Snacks |

> **Demo Tip:** Click **"Login with Active Directory · Team Directory (9 Accounts)"** on the login page to quickly preview or autofill any role, or sign in manually with username + password.

---

## Complete Feature Suite

- **Production Operations:** Production Overview, Production Orders (live inspector + output logging + CSV export), Create Production Order (live BOM raw-material stock check), Drag-and-Drop Gantt Production Planning (with overlap & shortage conflict auto-resolver), Production Lines Management, and Production Line Details.
- **True OEE & Downtime Pareto:** Pausing any line captures root-cause downtime reasons (*Sanitation/CIP, Changeover, Mechanical, Material Wait, Quality Hold*) and recalculates **OEE = Availability × Performance × Quality** + Downtime Pareto bars live.
- **Worker Floor Kiosk (`My Shift`):** Touch-friendly Shift Clock-In/Out, 5-point Pre-Shift GMP/Sanitation Checklist, big `+250 / +500 / +1,000` rapid output pad, and one-tap **Call Supervisor (Mary Luong)** escalation.
- **Digital Shift Handover:** 3-tier sign-off chain (**Millagros Correa → Mary Luong → Jamil Walai**) with timestamped signature codes (`SIG-...`).
- **QR Batch Traceability & Pallet Labels:** 4-stage farm-to-pallet lot genealogy, Camera QR / Floor Scanner, and offline printable QR Pallet Shipping Labels.
- **Live HACCP Thermal Compliance:** Real-time CCP safe-zone temperature gauges across all 4 lines, emergency drift alert simulator, corrective action logging, and printable FDA/HACCP Audit Sheet.
- **Full ERP Modules:** Notifications Center, Raw Materials, Inventory, Quality Control, Recipes & BOM, Procurement, Sales, Finance (Manager/Supervisor RBAC), Human Resources, Reports, Command Palette (`⌘K`), and Multi-Device Live SSE Sync.

---

## Running Across All 6 Platforms

### 1. Public Webpage & Mobile PWA (Instant)
Open **[https://bafalaaz.github.io/HarvestCore-ERP/](https://bafalaaz.github.io/HarvestCore-ERP/)** on any browser — or run locally with real-time multi-device SQLite + SSE sync:
```bash
python3 server.py --host 0.0.0.0 --port 8788
```
Scan the **Connect-Phone QR Code** inside **Settings** to open and sync live on iPhone, Android, Windows, Mac, or Linux.

### 2. macOS Desktop
- **Native Swift + WKWebView App (included):** Double-click `dist/macOS/HarvestCore ERP.app` (rebuild anytime with `./macos-native/build-macos-app.sh`).
- **Electron `.dmg` / `.zip`:** `npm install && npm run build:mac` (or download from GitHub Actions artifacts).

### 3. Windows 10 / 11
- **Zero-Install Desktop Window:** Double-click `desktop/windows/HarvestCore-ERP.vbs` (or run `desktop/windows/install-windows-shortcut.ps1` for Desktop & Start Menu shortcuts with `icon.ico`).
- **Electron `.exe` Installer:** `npm install && npm run build:win`.

### 4. Linux Desktop
- **Instant Launcher:** `./desktop/linux/install-linux.sh` installs **HarvestCore ERP** into GNOME/KDE Applications.
- **Electron `.AppImage` / `.deb`:** `npm install && npm run build:linux`.

### 5. iPhone / iPad (iOS)
- **Safari PWA:** Open the live URL in Safari → **Share → Add to Home Screen**.
- **Native Xcode App (Capacitor 6):** `npm install && npm run mobile:ios && npx cap open ios`.

### 6. Android Phone
- **Chrome PWA:** Open the live URL in Chrome → **Install app**.
- **Native `.apk` (Capacitor 6):** `npm install && npm run mobile:android` (or download the auto-built `.apk` from GitHub Actions).

---

## License

Released under the [MIT License](LICENSE).
