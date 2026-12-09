import type { ChatEvent } from "../protocol/protocol";
import type { Transport } from "./transport";

export class WebSocketTransport implements Transport {
    private socket: WebSocket | null = null;
    private listeners = new Set<(event: ChatEvent) => void>();
    private url: string;

    constructor(url: string) {
        this.url = url;
    }

    connect(): void {
        if (this.socket?.readyState === WebSocket.OPEN || this.socket?.readyState === WebSocket.CONNECTING) {
            return;
        }

        const socket = new WebSocket(this.url);
        this.socket = socket;

        socket.onmessage = (message) => {
            try {
                // Parse incoming chat data
                const event = JSON.parse(message.data) as ChatEvent;

                this.listeners.forEach((listener) => listener(event));
            } catch {
                console.warn("Received invalid chat event!");
            }
        };
    }

    disconnect(): void {
        this.socket?.close();
        this.socket = null;
    }

    send(event: ChatEvent): void {
        if (this.socket?.readyState !== WebSocket.OPEN) {
            console.warn("Cannot send: WebSocket is not connected!");
            return;
        }

        this.socket.send(JSON.stringify(event));
    }

    onEvent(callback: (event: ChatEvent) => void): () => void {
        this.listeners.add(callback);

        return () => {
            this.listeners.delete(callback);
        };
    }
}
