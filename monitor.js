/**
 * PumpPortal – Raw realtime feed dump
 * Run with: node monitor.js
 */

const WebSocket = require("ws");

const WS_URL = "wss://pumpportal.fun/api/data";

console.log("🔌 Connecting to PumpPortal realtime feed...");

const ws = new WebSocket(WS_URL);

ws.on("open", () => {
  console.log("✅ Connected");

  ws.send(
    JSON.stringify({
      method: "subscribeNewToken",
    })
  );

  console.log("📡 Subscribed to new token events (RAW)");
});

ws.on("message", (data) => {
  // Print EXACT raw payload
  console.log("📨 RAW MESSAGE:");
  console.log(data.toString());
  console.log("────────────────────────────");
});

ws.on("close", () => {
  console.log("🔴 Connection closed");
});

ws.on("error", (err) => {
  console.error("🔥 WebSocket error:", err);
});
