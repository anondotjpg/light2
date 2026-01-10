import WebSocket from "ws";

const ws = new WebSocket("wss://pumpportal.fun/api/data");

ws.on("open", () => {
  console.log("connected");

  ws.send(JSON.stringify({
    method: "subscribeTokenTrade",
    keys: [
      "FcAQaEFhVutT6WS8wa1bS2Ekiirm5e7X7buj3jxabonk"
    ]
  }));
});

ws.on("message", (data) => {
  const msg = JSON.parse(data.toString());
  console.log("trade:", msg);
});

ws.on("error", console.error);