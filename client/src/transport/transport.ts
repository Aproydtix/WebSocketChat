import type { ChatEvent, Participant } from "../protocol/protocol";

export interface Transport {
    connect(id: string, name: string): void;
    disconnect(): void;
    send(event: ChatEvent): void;
    onChatEvent(callback: (event: ChatEvent) => void): () => void;
    onPresence(callback: (participants: Participant[]) => void): () => void;
}
