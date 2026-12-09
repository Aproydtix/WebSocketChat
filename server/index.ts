import { WebSocketServer, WebSocket } from "ws";

interface Participant {
    id: string;
    name: string;
}

const wss = new WebSocketServer({ port: 8080 });

const participants = new Map<WebSocket, Participant>();

function broadcastPresence() {
    const event = JSON.stringify({
        type: "presence",
        participants: Array.from(participants.values()),
    });

    for (const client of wss.clients) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(event);
        }
    }
}

wss.on("connection", (socket) => {
    socket.on("message", (data) => {
        try {
            const event = JSON.parse(data.toString());

            if (event.type === "join") {
                const participant = {
                    id: event.id,
                    name: event.name,
                };

                participants.set(socket, participant);

                broadcastPresence();
                return;
            }

            if (!participants.has(socket)) return;

            if (event.type === "chat" && event.event) {
                const message = JSON.stringify(event);

                for (const client of wss.clients) {
                    if (client.readyState === WebSocket.OPEN) {
                        client.send(message);
                    }
                }
            }
        } catch {
            console.warn("Received invalid event");
        }
    });

    socket.on("close", () => {
        participants.delete(socket);
        broadcastPresence();
    });
});

console.log("Relay listening on ws://localhost:8080");
