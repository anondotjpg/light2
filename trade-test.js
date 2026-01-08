import WebSocket from "ws";

const ws = new WebSocket("wss://pumpportal.fun/api/data");

ws.on("open", () => {
  console.log("connected");

  ws.send(JSON.stringify({
    method: "subscribeTokenTrade",
    keys: [
      "CR9HNNwC65nufxAaGr1ZS2CwdLsPya2aR5g6954Fpump"
    ]
  }));
});

ws.on("message", (data) => {
  const msg = JSON.parse(data.toString());
  console.log("trade:", msg);
});

ws.on("error", console.error);