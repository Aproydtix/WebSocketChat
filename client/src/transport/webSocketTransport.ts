import type { ChatEvent, Participant, ServerEvent } from "../protocol/protocol";

import type { Transport } from "./transport";

export class WebSocketTransport implements Transport {
    private socket: WebSocket | null = null;
    private url: string;

    private chatEventListeners = new Set<(event: ChatEvent) => void>();
    private presenceListeners = new Set<(participants: Participant[]) => void>();

    constructor(url: string) {
        this.url = url;
    }

    connect(id: string, name: string): void {
        if (this.socket?.readyState === WebSocket.OPEN || this.socket?.readyState === WebSocket.CONNECTING) {
            return;
        }

        const socket = new WebSocket(this.url);
        this.socket = socket;

        socket.onopen = () => {
            socket.send(
                JSON.stringify({
                    type: "join",
                    id,
                    name,
                }),
            );
        };

        socket.onmessage = (message) => {
            try {
                const event = JSON.parse(message.data) as ServerEvent;

                if (event.type === "chat") {
                    this.chatEventListeners.forEach((listener) => listener(event.event));
                }

                if (event.type === "presence") {
                    this.presenceListeners.forEach((listener) => listener(event.participants));
                }
            } catch {
                console.warn("Received invalid server event");
            }
        };
    }

    disconnect(): void {
        this.socket?.close();
        this.socket = null;
    }

    send(event: ChatEvent): void {
        if (this.socket?.readyState !== WebSocket.OPEN) {
            console.warn("Cannot send: WebSocket is not connected");
            return;
        }

        this.socket.send(
            JSON.stringify({
                type: "chat",
                event,
            }),
        );
    }

    onChatEvent(callback: (event: ChatEvent) => void): () => void {
        this.chatEventListeners.add(callback);

        return () => {
            this.chatEventListeners.delete(callback);
        };
    }

    onPresence(callback: (participants: Participant[]) => void): () => void {
        this.presenceListeners.add(callback);

        return () => {
            this.presenceListeners.delete(callback);
        };
    }
}
