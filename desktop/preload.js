const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("FOODFLOW_DESKTOP", {
  platform: process.platform,
  runtime: "electron",
  version: "1.0.0"
});
