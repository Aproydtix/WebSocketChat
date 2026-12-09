import type { ChatEvent } from "../protocol/protocol";

export interface Transport {
    connect(): void;
    disconnect(): void;
    send(event: ChatEvent): void;
    onEvent(callback: (event: ChatEvent) => void): () => void;
}
