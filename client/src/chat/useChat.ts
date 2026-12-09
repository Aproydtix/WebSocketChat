import { useEffect, useRef, useState } from "react";

import type { ChatEvent } from "../protocol/protocol";
import { applyEvent, initialChatState } from "../protocol/chatReducer";
import { WebSocketTransport } from "../transport/webSocketTransport";

export function useChat(userId: string, userName: string) {
    const transportRef = useRef<WebSocketTransport | null>(null);

    const [state, setState] = useState(initialChatState);

    if (transportRef.current === null) {
        transportRef.current = new WebSocketTransport("ws://localhost:8080");
    }

    useEffect(() => {
        const transport = transportRef.current!;

        // Listen for incoming events
        const unsubscribe = transport.onEvent((event: ChatEvent) => {
            setState((previous) => applyEvent(previous, event));
        });

        transport.connect();

        return () => {
            unsubscribe();
            transport.disconnect();
        };
    }, []);

    function sendMessage(text: string) {
        // Trim text to avoid empty messages
        const trimmedText = text.trim();
        if (!trimmedText) return;

        const event: ChatEvent = {
            type: "message",
            id: crypto.randomUUID(),
            author: userId,
            authorName: userName,
            text: trimmedText,
            sentAt: Date.now(),
        };

        transportRef.current?.send(event);
    }

    return {
        messages: state.messages,
        sendMessage,
    };
}
