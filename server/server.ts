import { WebSocket, WebSocketServer } from "ws";

interface Participant {
    id: string;
    name: string;
}

interface JoinEvent {
    type: "join";
    id: string;
    name: string;
}

interface ChatEvent {
    type: "chat";
    event: unknown;
}

type ClientEvent = JoinEvent | ChatEvent;

export function createChatServer(port = 8080) {
    const wss = new WebSocketServer({ port });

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
            let event: ClientEvent;

            try {
                event = JSON.parse(data.toString()) as ClientEvent;
            } catch {
                console.warn("Received invalid JSON");
                return;
            }

            if (event.type === "join") {
                const participant = {
                    id: event.id,
                    name: event.name,
                };

                participants.set(socket, participant);

                console.log(`${event.name} (${event.id}) joined`);

                broadcastPresence();
                return;
            }

            if (event.type === "chat") {
                for (const client of wss.clients) {
                    if (client.readyState === WebSocket.OPEN) {
                        client.send(JSON.stringify(event));
                    }
                }
            }
        });

        socket.on("close", () => {
            const participant = participants.get(socket);

            if (participant) {
                console.log(`${participant.name} (${participant.id}) left`);
            }

            participants.delete(socket);
            broadcastPresence();
        });
    });

    return wss;
}
