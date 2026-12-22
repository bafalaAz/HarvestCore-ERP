/* FoodFlow ERP — Seed Data, Team Accounts, Production Lines, Orders & BOMs */

window.FOODFLOW_SEED = (function () {
  const FACTORIES = [
    { id: "main", name: "Main Factory", location: "Plant A · Food Processing Hub", capacity: "60,000 kg/day" },
    { id: "west", name: "West Bottling Plant", location: "Plant B · High-Speed Beverage", capacity: "42,000 L/day" },
    { id: "cold", name: "Cold-Chain Packaging", location: "Plant C · Dairy & Fresh", capacity: "28,000 kg/day" }
  ];

  // Exact 9 requested test personnel with structured usernames, employee IDs, passwords, roles, shifts, and line assignments
  const USERS = [
    {
      id: "u-jamil",
      name: "Jamil Walai",
      username: "jamil.walai",
      employeeId: "EMP-001",
      email: "jamil.walai@harvestcore.erp",
      password: "Manager@2026",
      role: "Manager",
      title: "Plant Operations Manager",
      department: "Executive Operations",
      shift: "Day Shift (07:00 AM – 04:00 PM)",
      assignedLine: "All Lines",
      status: "Active",
      efficiency: 99.1,
      avatarBg: "linear-gradient(135deg, #1E5631, #2F8E4E)",
      initials: "JW",
      phone: "+1 (555) 201-8801"
    },
    {
      id: "u-mary",
      name: "Mary Luong",
      username: "mary.luong",
      employeeId: "EMP-002",
      email: "mary.luong@harvestcore.erp",
      password: "Supervisor@2026",
      role: "Supervisor",
      title: "Production Floor Supervisor",
      department: "Production Operations",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      assignedLine: "Line 1 – Line 4",
      status: "Active",
      efficiency: 97.6,
      avatarBg: "linear-gradient(135deg, #1E6091, #2B7DE9)",
      initials: "ML",
      phone: "+1 (555) 201-8802"
    },
    {
      id: "u-millagros",
      name: "Millagros Correa",
      username: "millagros.correa",
      employeeId: "EMP-003",
      email: "millagros.correa@harvestcore.erp",
      password: "Leader@2026",
      role: "Leader",
      title: "Production Shift Leader",
      department: "Production Floor",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      assignedLine: "Line 1 – Beverage",
      status: "Active",
      efficiency: 96.8,
      avatarBg: "linear-gradient(135deg, #6B21A8, #9333EA)",
      initials: "MC",
      phone: "+1 (555) 201-8803"
    },
    {
      id: "u-alondra",
      name: "Alondra Ochoa",
      username: "alondra.ochoa",
      employeeId: "EMP-101",
      email: "alondra.ochoa@harvestcore.erp",
      password: "Worker@2026",
      role: "Worker",
      title: "Beverage Line Operator",
      department: "Beverage Bottling",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      assignedLine: "Line 1 – Beverage",
      status: "Active",
      efficiency: 96.4,
      avatarBg: "linear-gradient(135deg, #0F766E, #14B8A6)",
      initials: "AO",
      phone: "+1 (555) 201-8811"
    },
    {
      id: "u-maryana",
      name: "Maryana Ochoa",
      username: "maryana.ochoa",
      employeeId: "EMP-102",
      email: "maryana.ochoa@harvestcore.erp",
      password: "Worker@2026",
      role: "Worker",
      title: "Bottling & QC Operator",
      department: "Beverage Bottling",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      assignedLine: "Line 1 – Beverage",
      status: "Active",
      efficiency: 95.9,
      avatarBg: "linear-gradient(135deg, #B45309, #E59500)",
      initials: "MO",
      phone: "+1 (555) 201-8812"
    },
    {
      id: "u-shawn",
      name: "Shawn Pickens",
      username: "shawn.pickens",
      employeeId: "EMP-103",
      email: "shawn.pickens@harvestcore.erp",
      password: "Worker@2026",
      role: "Worker",
      title: "Dairy Processing Operator",
      department: "Dairy & Cold Fill",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      assignedLine: "Line 2 – Dairy",
      status: "Active",
      efficiency: 94.2,
      avatarBg: "linear-gradient(135deg, #0369A1, #0EA5E9)",
      initials: "SP",
      phone: "+1 (555) 201-8813"
    },
    {
      id: "u-joy",
      name: "Joy Ronquillo",
      username: "joy.ronquillo",
      employeeId: "EMP-104",
      email: "joy.ronquillo@harvestcore.erp",
      password: "Worker@2026",
      role: "Worker",
      title: "Bakery Oven & Packaging Operator",
      department: "Commercial Bakery",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      assignedLine: "Line 3 – Bakery",
      status: "Active",
      efficiency: 97.1,
      avatarBg: "linear-gradient(135deg, #BE185D, #EC4899)",
      initials: "JR",
      phone: "+1 (555) 201-8814"
    },
    {
      id: "u-hassami",
      name: "Hassami Baga",
      username: "hassami.baga",
      employeeId: "EMP-105",
      email: "hassami.baga@harvestcore.erp",
      password: "Worker@2026",
      role: "Worker",
      title: "Bakery Line Specialist",
      department: "Commercial Bakery",
      shift: "Afternoon Shift (02:00 PM – 10:00 PM)",
      assignedLine: "Line 3 – Bakery",
      status: "Active",
      efficiency: 95.3,
      avatarBg: "linear-gradient(135deg, #166534, #22C55E)",
      initials: "HB",
      phone: "+1 (555) 201-8815"
    },
    {
      id: "u-arthur",
      name: "Arthur Ganzon",
      username: "arthur.ganzon",
      employeeId: "EMP-106",
      email: "arthur.ganzon@harvestcore.erp",
      password: "Worker@2026",
      role: "Worker",
      title: "Snacks Packaging Operator",
      department: "Snacks & Extrusion",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      assignedLine: "Line 4 – Snacks",
      status: "Active",
      efficiency: 93.8,
      avatarBg: "linear-gradient(135deg, #4338CA, #6366F1)",
      initials: "AG",
      phone: "+1 (555) 201-8816"
    }
  ];

  const PRODUCTS = [
    {
      id: "prod-oj500",
      name: "Orange Juice 500ml",
      category: "Beverage",
      unit: "pcs",
      defaultLineId: "line-1",
      image: "assets/images/line-beverage.jpg",
      ratePerHour: 1250,
      unitCost: 0.72,
      salePrice: 1.65,
      bomPer1000: [
        { materialId: "rm-orange", qty: 500 },
        { materialId: "rm-sugar", qty: 100 },
        { materialId: "rm-water", qty: 800 },
        { materialId: "rm-bottles", qty: 1000 }
      ]
    },
    {
      id: "prod-tomato",
      name: "Tomato Sauce 250g",
      category: "Beverage",
      unit: "pcs",
      defaultLineId: "line-1",
      image: "assets/images/line-beverage.jpg",
      ratePerHour: 950,
      unitCost: 0.64,
      salePrice: 1.45,
      bomPer1000: [
        { materialId: "rm-tomato", qty: 420 },
        { materialId: "rm-sugar", qty: 65 },
        { materialId: "rm-water", qty: 240 },
        { materialId: "rm-bottles", qty: 1000 }
      ]
    },
    {
      id: "prod-yogurt",
      name: "Yogurt 100g",
      category: "Dairy",
      unit: "pcs",
      defaultLineId: "line-2",
      image: "assets/images/line-dairy.jpg",
      ratePerHour: 1100,
      unitCost: 0.42,
      salePrice: 1.15,
      bomPer1000: [
        { materialId: "rm-milk", qty: 350 },
        { materialId: "rm-sugar", qty: 55 },
        { materialId: "rm-cups", qty: 1000 }
      ]
    },
    {
      id: "prod-biscuits",
      name: "Biscuits 200g",
      category: "Bakery",
      unit: "pcs",
      defaultLineId: "line-3",
      image: "assets/images/line-bakery.jpg",
      ratePerHour: 1450,
      unitCost: 0.51,
      salePrice: 1.35,
      bomPer1000: [
        { materialId: "rm-flour", qty: 320 },
        { materialId: "rm-sugar", qty: 90 },
        { materialId: "rm-oil", qty: 75 },
        { materialId: "rm-pouches", qty: 1000 }
      ]
    },
    {
      id: "prod-jam",
      name: "Fruit Jam 350g",
      category: "Beverage",
      unit: "pcs",
      defaultLineId: "line-1",
      image: "assets/images/line-beverage.jpg",
      ratePerHour: 850,
      unitCost: 0.88,
      salePrice: 2.20,
      bomPer1000: [
        { materialId: "rm-orange", qty: 380 },
        { materialId: "rm-sugar", qty: 160 },
        { materialId: "rm-bottles", qty: 1000 }
      ]
    },
    {
      id: "prod-chips",
      name: "Potato Chips 100g",
      category: "Snacks",
      unit: "pcs",
      defaultLineId: "line-4",
      image: "assets/images/line-snacks.jpg",
      ratePerHour: 1350,
      unitCost: 0.46,
      salePrice: 1.40,
      bomPer1000: [
        { materialId: "rm-potato", qty: 460 },
        { materialId: "rm-oil", qty: 110 },
        { materialId: "rm-pouches", qty: 1000 }
      ]
    },
    {
      id: "prod-water",
      name: "Mineral Water 600ml",
      category: "Beverage",
      unit: "pcs",
      defaultLineId: "line-1",
      image: "assets/images/line-beverage.jpg",
      ratePerHour: 2400,
      unitCost: 0.19,
      salePrice: 0.65,
      bomPer1000: [
        { materialId: "rm-water", qty: 620 },
        { materialId: "rm-bottles", qty: 1000 }
      ]
    },
    {
      id: "prod-oil",
      name: "Cooking Oil 1L",
      category: "Beverage",
      unit: "pcs",
      defaultLineId: "line-1",
      image: "assets/images/line-beverage.jpg",
      ratePerHour: 1000,
      unitCost: 1.42,
      salePrice: 2.95,
      bomPer1000: [
        { materialId: "rm-oil", qty: 950 },
        { materialId: "rm-bottles", qty: 1000 }
      ]
    }
  ];

  const RAW_MATERIALS = [
    { id: "rm-orange", sku: "RM-101", name: "Orange Concentrate", unit: "kg", available: 6200, minStock: 1800, maxStock: 9000, supplier: "Citrus Valley Farms", unitCost: 1.85, lot: "LOT-OC-882", expiry: "Mar 18, 2027" },
    { id: "rm-sugar", sku: "RM-102", name: "Sugar", unit: "kg", available: 1200, minStock: 1500, maxStock: 6000, supplier: "Royal Sugar Co.", unitCost: 0.78, lot: "LOT-SG-409", expiry: "Aug 10, 2027" },
    { id: "rm-water", sku: "RM-103", name: "Purified Water", unit: "liter", available: 18500, minStock: 5000, maxStock: 30000, supplier: "Plant RO Filtration", unitCost: 0.04, lot: "LOT-WT-LIVE", expiry: "Continuous" },
    { id: "rm-bottles", sku: "RM-104", name: "Packaging Bottles", unit: "pcs", available: 24500, minStock: 8000, maxStock: 50000, supplier: "ClearPack Bottles", unitCost: 0.11, lot: "LOT-PB-712", expiry: "N/A" },
    { id: "rm-milk", sku: "RM-105", name: "Fresh Milk Base", unit: "kg", available: 3400, minStock: 1200, maxStock: 6000, supplier: "Alpine Dairy Co.", unitCost: 1.12, lot: "LOT-MK-229", expiry: "Dec 27, 2026" },
    { id: "rm-cups", sku: "RM-106", name: "Sealed Yogurt Cups", unit: "pcs", available: 16800, minStock: 6000, maxStock: 30000, supplier: "ClearPack Bottles", unitCost: 0.08, lot: "LOT-YC-504", expiry: "N/A" },
    { id: "rm-flour", sku: "RM-107", name: "Wheat Flour", unit: "kg", available: 5100, minStock: 1500, maxStock: 8000, supplier: "Golden Mills Inc.", unitCost: 0.62, lot: "LOT-WF-311", expiry: "Jun 15, 2027" },
    { id: "rm-potato", sku: "RM-108", name: "Grade-A Potatoes", unit: "kg", available: 4900, minStock: 2000, maxStock: 9000, supplier: "Heartland Growers", unitCost: 0.54, lot: "LOT-PT-118", expiry: "Jan 19, 2027" },
    { id: "rm-oil", sku: "RM-109", name: "Sunflower Oil", unit: "liter", available: 4200, minStock: 1200, maxStock: 8000, supplier: "SunGold Oils", unitCost: 1.30, lot: "LOT-SO-603", expiry: "Sep 22, 2027" },
    { id: "rm-tomato", sku: "RM-110", name: "Tomato Paste", unit: "kg", available: 2650, minStock: 900, maxStock: 5000, supplier: "SunVine Agro", unitCost: 1.24, lot: "LOT-TP-904", expiry: "May 02, 2027" },
    { id: "rm-pouches", sku: "RM-111", name: "Foil Snack Pouches", unit: "pcs", available: 28000, minStock: 10000, maxStock: 55000, supplier: "FlexiWrap Packaging", unitCost: 0.06, lot: "LOT-FP-338", expiry: "N/A" }
  ];

  const LINES = [
    {
      id: "line-1",
      number: 1,
      name: "Line 1 – Beverage",
      shortName: "Line 1 – Juice",
      type: "Beverage",
      subtitle: "Beverage Production Line",
      status: "Running",
      currentProduct: "Orange Juice 500ml",
      currentOrderId: "PO-2026-1045",
      progress: 75,
      speed: 120,
      capacity: 150,
      efficiency: 95.8,
      runningTime: "8h 24m",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      supervisor: "Mary Luong",
      leader: "Millagros Correa",
      workers: ["Alondra Ochoa", "Maryana Ochoa"],
      temperature: "4.2 °C",
      pressure: "2.4 bar",
      nextMaintenance: "Dec 28, 2026",
      maintenanceCountdown: "In 3 days",
      image: "assets/images/line-beverage.jpg",
      cameraLabel: "Camera 1 · Beverage Bottling",
      perfSeries: {
        "1h": [62, 98, 112, 108, 116, 125, 104, 115, 124, 130],
        "8h": [88, 105, 118, 121, 116, 124, 128, 120, 125, 122],
        "24h": [95, 102, 110, 115, 120, 118, 122, 126, 119, 120]
      },
      statusSplit: { running: 92, idle: 5, stopped: 3 },
      recentActivity: [
        { time: "10:52 AM", title: "Production resumed", detail: "Line 1 – Beverage · Operator: Alondra Ochoa", tone: "success" },
        { time: "10:30 AM", title: "Efficiency reached 95.8%", detail: "Verified by Millagros Correa (Leader)", tone: "success" },
        { time: "09:45 AM", title: "Quality check passed", detail: "Batch #B-2026-1045 · QC logged by Maryana Ochoa", tone: "info" },
        { time: "09:20 AM", title: "Production paused", detail: "Routine nozzle sanitation · Approved by Mary Luong", tone: "warning" }
      ]
    },
    {
      id: "line-2",
      number: 2,
      name: "Line 2 – Dairy",
      shortName: "Line 2 – Dairy",
      type: "Dairy",
      subtitle: "Cold-Fill Dairy Production Line",
      status: "Paused",
      currentProduct: "Yogurt 100g",
      currentOrderId: "PO-2026-1044",
      progress: 45,
      speed: 80,
      capacity: 120,
      efficiency: 89.4,
      runningTime: "5h 12m",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      supervisor: "Mary Luong",
      leader: "Millagros Correa",
      workers: ["Shawn Pickens"],
      temperature: "3.1 °C",
      pressure: "1.9 bar",
      nextMaintenance: "Dec 26, 2026",
      maintenanceCountdown: "In 4 days",
      image: "assets/images/line-dairy.jpg",
      cameraLabel: "Camera 2 · Cold-Fill Dairy",
      perfSeries: {
        "1h": [76, 82, 85, 80, 79, 84, 72, 65, 58, 80],
        "8h": [84, 88, 91, 86, 82, 79, 80, 77, 81, 80],
        "24h": [80, 86, 89, 85, 88, 84, 78, 82, 81, 80]
      },
      statusSplit: { running: 78, idle: 15, stopped: 7 },
      recentActivity: [
        { time: "10:30 AM", title: "Line paused for foil reel swap", detail: "Operator: Shawn Pickens · Supervisor: Mary Luong", tone: "warning" },
        { time: "09:50 AM", title: "Cold-chain temp verified 3.1°C", detail: "Batch #B-4582 · Within spec", tone: "success" },
        { time: "08:15 AM", title: "Shift startup completed", detail: "Morning Shift handover signed", tone: "info" }
      ]
    },
    {
      id: "line-3",
      number: 3,
      name: "Line 3 – Bakery",
      shortName: "Line 3 – Bakery",
      type: "Bakery",
      subtitle: "Tunnel Oven Bakery Line",
      status: "Running",
      currentProduct: "Biscuits 200g",
      currentOrderId: "PO-2026-1043",
      progress: 90,
      speed: 150,
      capacity: 170,
      efficiency: 96.2,
      runningTime: "7h 50m",
      shift: "Morning & Afternoon Split",
      supervisor: "Mary Luong",
      leader: "Millagros Correa",
      workers: ["Joy Ronquillo", "Hassami Baga"],
      temperature: "192 °C",
      pressure: "1.1 bar",
      nextMaintenance: "Dec 30, 2026",
      maintenanceCountdown: "In 8 days",
      image: "assets/images/line-bakery.jpg",
      cameraLabel: "Camera 3 · Tunnel Oven Bakery",
      perfSeries: {
        "1h": [132, 140, 144, 148, 150, 149, 152, 147, 151, 150],
        "8h": [138, 142, 146, 149, 150, 151, 148, 152, 149, 150],
        "24h": [134, 139, 145, 148, 147, 150, 149, 151, 150, 150]
      },
      statusSplit: { running: 94, idle: 4, stopped: 2 },
      recentActivity: [
        { time: "10:40 AM", title: "90% batch milestone reached", detail: "Biscuits 200g · Joy Ronquillo & Hassami Baga", tone: "success" },
        { time: "09:45 AM", title: "Batch PO-2026-1043 bake verified", detail: "Moisture & crispness passed QA", tone: "success" },
        { time: "07:30 AM", title: "Oven preheat stabilized at 192°C", detail: "Automated thermal lock active", tone: "info" }
      ]
    },
    {
      id: "line-4",
      number: 4,
      name: "Line 4 – Snacks",
      shortName: "Line 4 – Snacks",
      type: "Snacks",
      subtitle: "High-Speed Snacks Packaging Line",
      status: "Running",
      currentProduct: "Potato Chips 100g",
      currentOrderId: "PO-2026-1041",
      progress: 60,
      speed: 110,
      capacity: 140,
      efficiency: 91.5,
      runningTime: "6h 05m",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      supervisor: "Mary Luong",
      leader: "Millagros Correa",
      workers: ["Arthur Ganzon"],
      temperature: "22.4 °C",
      pressure: "3.2 bar",
      nextMaintenance: "Dec 29, 2026",
      maintenanceCountdown: "In 7 days",
      image: "assets/images/line-snacks.jpg",
      cameraLabel: "Camera 4 · Snacks Multi-Head Weigher",
      perfSeries: {
        "1h": [94, 102, 108, 105, 110, 112, 109, 111, 108, 110],
        "8h": [96, 100, 104, 108, 110, 109, 111, 108, 110, 110],
        "24h": [92, 98, 103, 106, 108, 109, 107, 110, 109, 110]
      },
      statusSplit: { running: 86, idle: 9, stopped: 5 },
      recentActivity: [
        { time: "10:15 AM", title: "Nitrogen flush calibrated", detail: "Operator: Arthur Ganzon · Seal integrity 99.4%", tone: "success" },
        { time: "09:10 AM", title: "Seasoning hopper refilled", detail: "Sea Salt Classic blend · 320 kg", tone: "info" }
      ]
    }
  ];

  // 16 rich production orders matching Screenshots 4 & 5
  const ORDERS = [
    { id: "PO-2026-1045", product: "Orange Juice 500ml", qty: 10000, produced: 6500, unit: "pcs", status: "In Progress", priority: "High", startDate: "Dec 22, 2026", startTime: "08:00 AM", expectedEnd: "Dec 23, 2026 – 06:00 PM", lineId: "line-1", lineName: "Line 1", leader: "Millagros Correa", workers: ["Alondra Ochoa", "Maryana Ochoa"], notes: "Export cold-chain priority order. Maintain Brix 11.8°." },
    { id: "PO-2026-1044", product: "Tomato Sauce 250g", qty: 5000, produced: 5000, unit: "pcs", status: "Completed", priority: "Medium", startDate: "Dec 22, 2026", startTime: "06:30 AM", expectedEnd: "Dec 22, 2026 – 01:30 PM", lineId: "line-1", lineName: "Line 1", leader: "Millagros Correa", workers: ["Alondra Ochoa"], notes: "Passed microbiology and seal vacuum check." },
    { id: "PO-2026-1043", product: "Biscuits 200g", qty: 8000, produced: 7200, unit: "pcs", status: "In Progress", priority: "High", startDate: "Dec 21, 2026", startTime: "07:00 AM", expectedEnd: "Dec 22, 2026 – 04:00 PM", lineId: "line-3", lineName: "Line 3", leader: "Millagros Correa", workers: ["Joy Ronquillo", "Hassami Baga"], notes: "Holiday retail run — golden bake profile." },
    { id: "PO-2026-1042", product: "Fruit Jam 350g", qty: 6000, produced: 4200, unit: "pcs", status: "Pending", priority: "Medium", startDate: "Dec 21, 2026", startTime: "10:00 AM", expectedEnd: "Dec 23, 2026 – 02:00 PM", lineId: "line-1", lineName: "Line 1", leader: "Millagros Correa", workers: ["Maryana Ochoa"], notes: "Awaiting jar sanitization changeover." },
    { id: "PO-2026-1041", product: "Potato Chips 100g", qty: 12000, produced: 7200, unit: "pcs", status: "Planned", priority: "Medium", startDate: "Dec 20, 2026", startTime: "08:00 AM", expectedEnd: "Dec 23, 2026 – 08:00 PM", lineId: "line-4", lineName: "Line 4", leader: "Millagros Correa", workers: ["Arthur Ganzon"], notes: "Standard nitrogen-flushed retail bags." },
    { id: "PO-2026-1040", product: "Mineral Water 600ml", qty: 20000, produced: 16400, unit: "pcs", status: "In Progress", priority: "High", startDate: "Dec 20, 2026", startTime: "06:00 AM", expectedEnd: "Dec 22, 2026 – 05:00 PM", lineId: "line-1", lineName: "Line 1", leader: "Millagros Correa", workers: ["Alondra Ochoa", "Maryana Ochoa"], notes: "High-speed bottling run." },
    { id: "PO-2026-1039", product: "Sugar 1kg", qty: 5000, produced: 0, unit: "kg", status: "Cancelled", priority: "Low", startDate: "Dec 19, 2026", startTime: "09:00 AM", expectedEnd: "Dec 20, 2026 – 05:00 PM", lineId: "line-4", lineName: "Line 4", leader: "Millagros Correa", workers: ["Arthur Ganzon"], notes: "Cancelled by Manager Jamil Walai due to customer rescheduling." },
    { id: "PO-2026-1038", product: "Cooking Oil 1L", qty: 8000, produced: 8000, unit: "pcs", status: "Completed", priority: "Medium", startDate: "Dec 18, 2026", startTime: "07:00 AM", expectedEnd: "Dec 19, 2026 – 03:00 PM", lineId: "line-1", lineName: "Line 1", leader: "Millagros Correa", workers: ["Alondra Ochoa"], notes: "Completed ahead of schedule." },
    { id: "PO-2026-1037", product: "Yogurt 100g", qty: 9000, produced: 4050, unit: "pcs", status: "In Progress", priority: "High", startDate: "Dec 22, 2026", startTime: "06:00 AM", expectedEnd: "Dec 23, 2026 – 12:00 PM", lineId: "line-2", lineName: "Line 2", leader: "Millagros Correa", workers: ["Shawn Pickens"], notes: "Probiotic cold-fill run." },
    { id: "PO-2026-1036", product: "Orange Juice 500ml", qty: 12000, produced: 12000, unit: "pcs", status: "Completed", priority: "High", startDate: "Dec 18, 2026", startTime: "06:00 AM", expectedEnd: "Dec 18, 2026 – 04:00 PM", lineId: "line-1", lineName: "Line 1", leader: "Millagros Correa", workers: ["Alondra Ochoa", "Maryana Ochoa"], notes: "Batch #B-2026-1036 released to warehouse." },
    { id: "PO-2026-1035", product: "Biscuits 200g", qty: 10000, produced: 10000, unit: "pcs", status: "Completed", priority: "Medium", startDate: "Dec 17, 2026", startTime: "07:00 AM", expectedEnd: "Dec 17, 2026 – 06:00 PM", lineId: "line-3", lineName: "Line 3", leader: "Millagros Correa", workers: ["Joy Ronquillo", "Hassami Baga"], notes: "100% QC pass rate." },
    { id: "PO-2026-1034", product: "Potato Chips 100g", qty: 15000, produced: 9600, unit: "pcs", status: "In Progress", priority: "Medium", startDate: "Dec 17, 2026", startTime: "08:00 AM", expectedEnd: "Dec 22, 2026 – 09:00 PM", lineId: "line-4", lineName: "Line 4", leader: "Millagros Correa", workers: ["Arthur Ganzon"], notes: "Regional distributor pack." },
    { id: "PO-2026-1033", product: "Yogurt 100g", qty: 7500, produced: 0, unit: "pcs", status: "Pending", priority: "Medium", startDate: "Dec 23, 2026", startTime: "06:00 AM", expectedEnd: "Dec 24, 2026 – 02:00 PM", lineId: "line-2", lineName: "Line 2", leader: "Millagros Correa", workers: ["Shawn Pickens"], notes: "Scheduled after Line 2 maintenance." },
    { id: "PO-2026-1032", product: "Mineral Water 600ml", qty: 25000, produced: 25000, unit: "pcs", status: "Completed", priority: "Low", startDate: "Dec 16, 2026", startTime: "06:00 AM", expectedEnd: "Dec 16, 2026 – 05:30 PM", lineId: "line-1", lineName: "Line 1", leader: "Millagros Correa", workers: ["Alondra Ochoa"], notes: "Bulk pallet shipment." },
    { id: "PO-2026-1031", product: "Fruit Jam 350g", qty: 4500, produced: 4500, unit: "pcs", status: "Completed", priority: "Low", startDate: "Dec 15, 2026", startTime: "08:00 AM", expectedEnd: "Dec 15, 2026 – 04:00 PM", lineId: "line-1", lineName: "Line 1", leader: "Millagros Correa", workers: ["Maryana Ochoa"], notes: "Seasonal gift edition." },
    { id: "PO-2026-1030", product: "Biscuits 200g", qty: 9000, produced: 3600, unit: "pcs", status: "Pending", priority: "High", startDate: "Dec 23, 2026", startTime: "07:00 AM", expectedEnd: "Dec 24, 2026 – 05:00 PM", lineId: "line-3", lineName: "Line 3", leader: "Millagros Correa", workers: ["Joy Ronquillo", "Hassami Baga"], notes: "Awaiting final flour lot release." }
  ];

  const NOTIFICATIONS = [
    {
      id: "n-1",
      category: "Production",
      type: "success",
      unread: true,
      title: "Production Order Completed",
      summary: "PO-2026-1204 has been completed successfully.",
      timeAgo: "2 min ago",
      orderId: "PO-2026-1045",
      displayOrderId: "PO-2026-1204",
      product: "Orange Juice 500ml",
      quantity: "12,000 Bottles",
      completionTime: "Dec 22, 2026 – 09:15 AM",
      line: "Line 1 – Beverage",
      supervisor: "Mary Luong",
      operator: "Alondra Ochoa & Maryana Ochoa",
      image: "assets/images/line-beverage.jpg"
    },
    {
      id: "n-2",
      category: "Inventory",
      type: "warning",
      unread: true,
      title: "Raw Material Stock Low",
      summary: "Sugar stock is below threshold (1,200 kg left · Min 1,500 kg).",
      timeAgo: "10 min ago",
      orderId: "PO-2026-1045",
      displayOrderId: "RM-102 · Sugar",
      product: "Refined White Sugar",
      quantity: "1,200 kg Available (Min: 1,500 kg)",
      completionTime: "Dec 22, 2026 – 09:05 AM",
      line: "Main Warehouse · Bay B2",
      supervisor: "Mary Luong",
      operator: "Procurement Escalated to Jamil Walai",
      image: "assets/images/line-bakery.jpg"
    },
    {
      id: "n-3",
      category: "Inventory",
      type: "warning",
      unread: true,
      title: "Batch Nearing Expiry",
      summary: "Batch #B-4587 will expire in 3 days.",
      timeAgo: "15 min ago",
      orderId: "PO-2026-1037",
      displayOrderId: "Batch #B-4587",
      product: "Yogurt 100g (Cold Storage)",
      quantity: "1,850 Cups",
      completionTime: "Expires Dec 25, 2026",
      line: "Line 2 – Dairy · Cold Vault 1",
      supervisor: "Mary Luong",
      operator: "Shawn Pickens",
      image: "assets/images/line-dairy.jpg"
    },
    {
      id: "n-4",
      category: "Quality",
      type: "info",
      unread: false,
      title: "Quality Inspection Approved",
      summary: "Batch #B-4582 passed quality control.",
      timeAgo: "25 min ago",
      orderId: "PO-2026-1044",
      displayOrderId: "Batch #B-4582",
      product: "Tomato Sauce 250g",
      quantity: "5,000 Jars",
      completionTime: "Dec 22, 2026 – 08:48 AM",
      line: "Line 1 – Beverage",
      supervisor: "Mary Luong",
      operator: "Millagros Correa (Leader Sign-off)",
      image: "assets/images/line-beverage.jpg"
    },
    {
      id: "n-5",
      category: "Procurement",
      type: "danger",
      unread: false,
      title: "Supplier Delivery Delayed",
      summary: "Royal Sugar Co. delivery is delayed by 1 day.",
      timeAgo: "1 hour ago",
      orderId: "PO-2026-1042",
      displayOrderId: "SUP-DEL-904",
      product: "Bulk Sugar Shipment (5,000 kg)",
      quantity: "5,000 kg",
      completionTime: "Revised ETA: Dec 23, 2026 – 01:00 PM",
      line: "Receiving Dock 2",
      supervisor: "Jamil Walai",
      operator: "Logistics Alert",
      image: "assets/images/line-snacks.jpg"
    },
    {
      id: "n-6",
      category: "Sales",
      type: "success",
      unread: false,
      title: "New Purchase Order",
      summary: "PO-2026-1205 has been created for Metro Fresh Grocers.",
      timeAgo: "1 hour ago",
      orderId: "PO-2026-1043",
      displayOrderId: "PO-2026-1205",
      product: "Biscuits 200g & Potato Chips 100g",
      quantity: "18,000 Packs",
      completionTime: "Dec 22, 2026 – 08:10 AM",
      line: "Line 3 – Bakery & Line 4 – Snacks",
      supervisor: "Jamil Walai",
      operator: "Joy Ronquillo, Hassami Baga, Arthur Ganzon",
      image: "assets/images/line-bakery.jpg"
    }
  ];

  const SCHEDULE_BLOCKS = [
    { id: "sch-1", lineId: "line-1", lineLabel: "Line 1 – Beverage", label: "Orange Juice 10,000L", startDay: 1, spanDays: 3, color: "green", orderId: "PO-2026-1045", lead: "Millagros Correa", workers: "Alondra Ochoa, Maryana Ochoa" },
    { id: "sch-2", lineId: "line-2", lineLabel: "Line 2 – Dairy", label: "Yogurt 8,000L", startDay: 3, spanDays: 3, color: "green", orderId: "PO-2026-1037", lead: "Millagros Correa", workers: "Shawn Pickens" },
    { id: "sch-3", lineId: "line-3", lineLabel: "Line 3 – Bakery", label: "Biscuits 12,000 pcs", startDay: 0, spanDays: 3, color: "blue", orderId: "PO-2026-1043", lead: "Millagros Correa", workers: "Joy Ronquillo, Hassami Baga" },
    { id: "sch-4", lineId: "line-4", lineLabel: "Line 4 – Snacks", label: "Chips 15,000 pcs", startDay: 4, spanDays: 3, color: "green", orderId: "PO-2026-1041", lead: "Millagros Correa", workers: "Arthur Ganzon" }
  ];

  const UPCOMING_ACTIVITIES = [
    { id: "act-1", title: "Line 1 Maintenance", time: "Dec 24, 2026 – 09:00 AM", status: "Scheduled", owner: "Mary Luong", tone: "success" },
    { id: "act-2", title: "Raw Material Check", time: "Dec 25, 2026 – 10:00 AM", status: "Reminder", owner: "Millagros Correa", tone: "info" },
    { id: "act-3", title: "Quality Inspection", time: "Dec 26, 2026 – 02:00 PM", status: "Pending", owner: "Maryana Ochoa", tone: "warning" }
  ];

  const QC_INSPECTIONS = [
    { id: "QC-2026-501", batch: "Batch #B-2026-1045", product: "Orange Juice 500ml", line: "Line 1 – Beverage", inspector: "Maryana Ochoa", approver: "Mary Luong", ph: "3.82", temp: "4.1°C", micro: "Pass (0 CFU)", status: "Approved", date: "Dec 22, 2026 · 09:45 AM" },
    { id: "QC-2026-502", batch: "Batch #B-4587", product: "Yogurt 100g", line: "Line 2 – Dairy", inspector: "Shawn Pickens", approver: "Mary Luong", ph: "4.45", temp: "3.2°C", micro: "Pending Lab", status: "Pending", date: "Dec 22, 2026 · 10:12 AM" },
    { id: "QC-2026-503", batch: "Batch #B-4582", product: "Tomato Sauce 250g", line: "Line 1 – Beverage", inspector: "Alondra Ochoa", approver: "Mary Luong", ph: "4.18", temp: "21.0°C", micro: "Pass (0 CFU)", status: "Approved", date: "Dec 22, 2026 · 08:40 AM" },
    { id: "QC-2026-504", batch: "Batch #B-4590", product: "Biscuits 200g", line: "Line 3 – Bakery", inspector: "Joy Ronquillo", approver: "Millagros Correa", ph: "6.10", temp: "24.5°C", micro: "Pass (Low Aw)", status: "Pending", date: "Dec 22, 2026 · 10:55 AM" },
    { id: "QC-2026-505", batch: "Batch #B-4591", product: "Potato Chips 100g", line: "Line 4 – Snacks", inspector: "Arthur Ganzon", approver: "Mary Luong", ph: "5.95", temp: "22.2°C", micro: "Pass (Sealed)", status: "Approved", date: "Dec 21, 2026 · 03:20 PM" }
  ];

  const PROCUREMENT = [
    { id: "PUR-2026-801", supplier: "Royal Sugar Co.", item: "Sugar (5,000 kg)", total: "$3,900", eta: "Dec 23, 2026", status: "Delayed", buyer: "Jamil Walai" },
    { id: "PUR-2026-802", supplier: "Citrus Valley Farms", item: "Orange Concentrate (4,000 kg)", total: "$7,400", eta: "Dec 24, 2026", status: "In Progress", buyer: "Mary Luong" },
    { id: "PUR-2026-803", supplier: "ClearPack Bottles", item: "Packaging Bottles (30,000 pcs)", total: "$3,300", eta: "Dec 22, 2026", status: "Completed", buyer: "Jamil Walai" },
    { id: "PUR-2026-804", supplier: "Alpine Dairy Co.", item: "Fresh Milk Base (3,500 kg)", total: "$3,920", eta: "Dec 23, 2026", status: "Scheduled", buyer: "Mary Luong" }
  ];

  const SALES_ORDERS = [
    { id: "SO-2026-310", customer: "Metro Fresh Grocers", items: "Orange Juice 500ml (10,000 pcs)", revenue: "$16,500", delivery: "Dec 24, 2026", status: "In Progress" },
    { id: "SO-2026-309", customer: "Pacific Retail Group", items: "Biscuits 200g (8,000 pcs)", revenue: "$10,800", delivery: "Dec 23, 2026", status: "Completed" },
    { id: "SO-2026-308", customer: "Harbor Mart Distribution", items: "Potato Chips 100g (12,000 pcs)", revenue: "$16,800", delivery: "Dec 26, 2026", status: "Scheduled" },
    { id: "SO-2026-307", customer: "GreenLeaf Supermarkets", items: "Yogurt 100g (9,000 pcs)", revenue: "$10,350", delivery: "Dec 24, 2026", status: "In Progress" }
  ];

  const RECENT_EVENTS = [
    { id: "ev-1", time: "11:10 AM", title: "Line 1: Production resumed", detail: "Beverage · 12,000 pcs target · Alondra Ochoa", tone: "success" },
    { id: "ev-2", time: "10:50 AM", title: "Quality check passed", detail: "Batch #B-2026-1045 · Approved by Mary Luong", tone: "success" },
    { id: "ev-3", time: "10:30 AM", title: "Line 2: Paused", detail: "Maintenance / Foil reel swap · Shawn Pickens", tone: "warning" },
    { id: "ev-4", time: "09:45 AM", title: "Line 3: Production milestone", detail: "Bakery · 8,000 pcs · Joy Ronquillo & Hassami Baga", tone: "info" }
  ];

  const PRODUCTION_CHARTS = {
    Daily: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      production: [26200, 31500, 28100, 33400, 42800, 38900, 36200],
      target: [28500, 34800, 30200, 37600, 45200, 42100, 39100]
    },
    Weekly: {
      labels: ["W1", "W2", "W3", "W4", "W5", "W6", "W7"],
      production: [178000, 195000, 210000, 204000, 232000, 241000, 248000],
      target: [185000, 200000, 212000, 215000, 228000, 238000, 245000]
    },
    Monthly: {
      labels: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      production: [740000, 795000, 820000, 860000, 912000, 948000, 986000],
      target: [760000, 800000, 840000, 870000, 900000, 940000, 975000]
    }
  };

  const DOWNTIME_LOGS = [
    { id: "dt-1", lineId: "line-2", lineName: "Line 2 – Dairy", reason: "Product Changeover", minutes: 38, time: "10:30 AM", reportedBy: "Shawn Pickens", approvedBy: "Mary Luong", notes: "Foil reel changeover & allergen wipe-down" },
    { id: "dt-2", lineId: "line-1", lineName: "Line 1 – Beverage", reason: "Sanitation / CIP", minutes: 24, time: "09:20 AM", reportedBy: "Alondra Ochoa", approvedBy: "Mary Luong", notes: "Scheduled bottling nozzle CIP flush" },
    { id: "dt-3", lineId: "line-4", lineName: "Line 4 – Snacks", reason: "Mechanical Adjustment", minutes: 19, time: "08:45 AM", reportedBy: "Arthur Ganzon", approvedBy: "Millagros Correa", notes: "Multi-head weigher belt tension alignment" },
    { id: "dt-4", lineId: "line-3", lineName: "Line 3 – Bakery", reason: "Quality Hold", minutes: 12, time: "07:55 AM", reportedBy: "Joy Ronquillo", approvedBy: "Mary Luong", notes: "Moisture curve check after oven ramp-up" },
    { id: "dt-5", lineId: "line-1", lineName: "Line 1 – Beverage", reason: "Material Wait", minutes: 14, time: "Yesterday", reportedBy: "Maryana Ochoa", approvedBy: "Millagros Correa", notes: "Pallet staging transfer from Bay B2" }
  ];

  const SHIFT_HANDOVERS = [
    {
      id: "sh-2026-1222-am",
      date: "Dec 22, 2026",
      shift: "Morning Shift (06:00 AM – 02:00 PM)",
      leader: "Millagros Correa",
      supervisor: "Mary Luong",
      manager: "Jamil Walai",
      totalUnits: 34850,
      scrapKg: 42,
      oee: 91.4,
      highlights: "Line 1 (Alondra & Maryana) ran 95.8% efficiency on Orange Juice 500ml. Line 3 (Joy & Hassami) reached 90% on Biscuits 200g.",
      openIssues: "Line 2 paused briefly for foil reel swap (Shawn Pickens). Sugar stock at 1,200 kg — Royal Sugar Co. truck ETA tomorrow 1 PM.",
      leaderSignedAt: "Dec 22, 2026 · 01:48 PM",
      supervisorSignedAt: "Dec 22, 2026 · 01:55 PM",
      supervisorSigCode: "SIG-ML-261222-1355",
      managerApprovedAt: null,
      managerSigCode: null,
      status: "Supervisor Signed"
    },
    {
      id: "sh-2026-1221-pm",
      date: "Dec 21, 2026",
      shift: "Afternoon Shift (02:00 PM – 10:00 PM)",
      leader: "Millagros Correa",
      supervisor: "Mary Luong",
      manager: "Jamil Walai",
      totalUnits: 31200,
      scrapKg: 36,
      oee: 90.2,
      highlights: "Completed Cooking Oil 1L & Tomato Sauce batches ahead of target. Zero HACCP temperature deviations.",
      openIssues: "None — all 4 lines sanitized and ready for morning startup.",
      leaderSignedAt: "Dec 21, 2026 · 09:50 PM",
      supervisorSignedAt: "Dec 21, 2026 · 09:56 PM",
      supervisorSigCode: "SIG-ML-261221-2156",
      managerApprovedAt: "Dec 22, 2026 · 07:15 AM",
      managerSigCode: "SIG-JW-261222-0715",
      status: "Manager Approved"
    }
  ];

  const HACCP_SENSORS = [
    { lineId: "line-1", lineName: "Line 1 – Beverage", zone: "Cold Bottling Filler", currentTemp: 4.2, minSafe: 2.0, maxSafe: 6.0, unit: "°C", humidity: "46%", status: "In Spec", lastCheck: "11:12 AM" },
    { lineId: "line-2", lineName: "Line 2 – Dairy", zone: "Sterile Dairy Cold-Fill", currentTemp: 3.1, minSafe: 1.5, maxSafe: 4.5, unit: "°C", humidity: "42%", status: "In Spec", lastCheck: "11:12 AM" },
    { lineId: "line-3", lineName: "Line 3 – Bakery", zone: "Tunnel Baking Oven", currentTemp: 192.0, minSafe: 185.0, maxSafe: 200.0, unit: "°C", humidity: "18%", status: "In Spec", lastCheck: "11:12 AM" },
    { lineId: "line-4", lineName: "Line 4 – Snacks", zone: "Nitrogen Seal Packaging", currentTemp: 22.4, minSafe: 18.0, maxSafe: 26.0, unit: "°C", humidity: "35%", status: "In Spec", lastCheck: "11:12 AM" }
  ];

  const TRACE_BATCHES = [
    {
      batchId: "B-2026-1045",
      orderId: "PO-2026-1045",
      product: "Orange Juice 500ml",
      qty: "10,000 pcs",
      line: "Line 1 – Beverage",
      producedDate: "Dec 22, 2026",
      expiryDate: "Mar 22, 2027",
      supervisor: "Mary Luong",
      leader: "Millagros Correa",
      operators: ["Alondra Ochoa", "Maryana Ochoa"],
      rawLots: [
        { material: "Orange Concentrate", lot: "LOT-OC-882", supplier: "Citrus Valley Farms", qtyUsed: "5,000 kg" },
        { material: "Sugar", lot: "LOT-SG-409", supplier: "Royal Sugar Co.", qtyUsed: "1,000 kg" },
        { material: "Purified Water", lot: "LOT-WT-LIVE", supplier: "Plant RO Filtration", qtyUsed: "8,000 liter" },
        { material: "Packaging Bottles", lot: "LOT-PB-712", supplier: "ClearPack Bottles", qtyUsed: "10,000 pcs" }
      ],
      qcId: "QC-2026-501",
      qcSummary: "pH 3.82 · 4.1°C · 0 CFU Micro · Approved by Mary Luong",
      dispatch: "SO-2026-310 · Metro Fresh Grocers (Staging Bay A-1)",
      status: "Approved"
    },
    {
      batchId: "B-4587",
      orderId: "PO-2026-1037",
      product: "Yogurt 100g",
      qty: "9,000 pcs",
      line: "Line 2 – Dairy",
      producedDate: "Dec 22, 2026",
      expiryDate: "Dec 25, 2026",
      supervisor: "Mary Luong",
      leader: "Millagros Correa",
      operators: ["Shawn Pickens"],
      rawLots: [
        { material: "Fresh Milk Base", lot: "LOT-MK-229", supplier: "Alpine Dairy Co.", qtyUsed: "3,150 kg" },
        { material: "Sugar", lot: "LOT-SG-409", supplier: "Royal Sugar Co.", qtyUsed: "495 kg" },
        { material: "Sealed Yogurt Cups", lot: "LOT-YC-504", supplier: "ClearPack Bottles", qtyUsed: "9,000 pcs" }
      ],
      qcId: "QC-2026-502",
      qcSummary: "pH 4.45 · 3.2°C · Pending Final Micro Release",
      dispatch: "SO-2026-307 · GreenLeaf Supermarkets (Cold Vault 1)",
      status: "Pending"
    },
    {
      batchId: "B-4590",
      orderId: "PO-2026-1043",
      product: "Biscuits 200g",
      qty: "8,000 pcs",
      line: "Line 3 – Bakery",
      producedDate: "Dec 21, 2026",
      expiryDate: "Jun 21, 2027",
      supervisor: "Mary Luong",
      leader: "Millagros Correa",
      operators: ["Joy Ronquillo", "Hassami Baga"],
      rawLots: [
        { material: "Wheat Flour", lot: "LOT-WF-311", supplier: "Golden Mills Inc.", qtyUsed: "2,560 kg" },
        { material: "Sugar", lot: "LOT-SG-409", supplier: "Royal Sugar Co.", qtyUsed: "720 kg" },
        { material: "Sunflower Oil", lot: "LOT-SO-603", supplier: "SunGold Oils", qtyUsed: "600 liter" },
        { material: "Foil Snack Pouches", lot: "LOT-FP-338", supplier: "FlexiWrap Packaging", qtyUsed: "8,000 pcs" }
      ],
      qcId: "QC-2026-504",
      qcSummary: "pH 6.10 · Oven 192°C · Low Aw Verified · Millagros Correa",
      dispatch: "SO-2026-309 · Pacific Retail Group (Bay C-3)",
      status: "Approved"
    },
    {
      batchId: "B-4591",
      orderId: "PO-2026-1041",
      product: "Potato Chips 100g",
      qty: "12,000 pcs",
      line: "Line 4 – Snacks",
      producedDate: "Dec 20, 2026",
      expiryDate: "May 20, 2027",
      supervisor: "Mary Luong",
      leader: "Millagros Correa",
      operators: ["Arthur Ganzon"],
      rawLots: [
        { material: "Grade-A Potatoes", lot: "LOT-PT-118", supplier: "Heartland Growers", qtyUsed: "5,520 kg" },
        { material: "Sunflower Oil", lot: "LOT-SO-603", supplier: "SunGold Oils", qtyUsed: "1,320 liter" },
        { material: "Foil Snack Pouches", lot: "LOT-FP-338", supplier: "FlexiWrap Packaging", qtyUsed: "12,000 pcs" }
      ],
      qcId: "QC-2026-505",
      qcSummary: "N2 Seal 99.4% · 22.2°C · Approved by Mary Luong",
      dispatch: "SO-2026-308 · Harbor Mart Distribution (Bay D-4)",
      status: "Approved"
    }
  ];

  const GMP_CHECKLIST_TEMPLATE = [
    { id: "gmp-1", label: "PPE, Hairnet & Food-Safe Gloves Verified" },
    { id: "gmp-2", label: "Conveyor Belt & Contact Surfaces Sanitized (CIP)" },
    { id: "gmp-3", label: "Metal Detector & Check-Weigher Calibrated" },
    { id: "gmp-4", label: "Allergen Changeover Clearance Signed" },
    { id: "gmp-5", label: "Raw Material Lot Codes & Expiry Verified" }
  ];

  return {
    FACTORIES,
    USERS,
    PRODUCTS,
    RAW_MATERIALS,
    LINES,
    ORDERS,
    NOTIFICATIONS,
    SCHEDULE_BLOCKS,
    UPCOMING_ACTIVITIES,
    QC_INSPECTIONS,
    PROCUREMENT,
    SALES_ORDERS,
    RECENT_EVENTS,
    PRODUCTION_CHARTS,
    DOWNTIME_LOGS,
    SHIFT_HANDOVERS,
    HACCP_SENSORS,
    TRACE_BATCHES,
    GMP_CHECKLIST_TEMPLATE
  };
})();
