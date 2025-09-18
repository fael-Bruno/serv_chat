import WebSocket, { WebSocketServer } from "ws";

const PORT = process.env.PORT || 8080;
const wss = new WebSocketServer({ port: PORT });

const clients = new Set();

wss.on("connection", (ws) => {
  clients.add(ws);

  // 🔹 envia contagem inicial
  broadcast({ type: "online", online: clients.size });

  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg.toString());
      if (data.type === "chat") {
        broadcast({
          type: "chat",
          name: data.name?.slice(0, 20) || "Anônimo",
          message: String(data.message || "").slice(0, 300),
        });
      }
    } catch (e) {
      console.error("Erro ao processar mensagem:", e);
    }
  });

  ws.on("close", () => {
    clients.delete(ws);
    // 🔹 atualiza contagem ao sair
    broadcast({ type: "online", online: clients.size });
  });
});

function broadcast(payload) {
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN)
      client.send(JSON.stringify(payload));
  }
}

console.log("🔌 Chat WebSocket rodando na porta " + PORT);
