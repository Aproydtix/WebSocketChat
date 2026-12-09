import { WebSocketServer, WebSocket } from "ws";

const wss = new WebSocketServer({ port: 8080 });

wss.on("connection", (socket) => {
    console.log("client connected, total:", wss.clients.size);

    socket.on("message", (data) => {
        // Relay to everyone, including the sender
        for (const client of wss.clients) {
            if (client.readyState === WebSocket.OPEN) client.send(data.toString());
        }
    });
});

console.log("relay listening on ws://localhost:8080");
