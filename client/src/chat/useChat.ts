import { useEffect, useRef, useState } from "react";

import type { ChatEvent, Participant } from "../protocol/protocol";
import { applyEvent, initialChatState } from "../protocol/chatReducer";
import { WebSocketTransport } from "../transport/webSocketTransport";

export function useChat(userId: string, userName: string) {
    const transportRef = useRef<WebSocketTransport | null>(null);

    const [state, setState] = useState(initialChatState);
    const [participants, setParticipants] = useState<Participant[]>([]);

    if (transportRef.current === null) {
        transportRef.current = new WebSocketTransport("ws://localhost:8080");
    }

    useEffect(() => {
        const transport = transportRef.current!;

        const unsubscribeEvents = transport.onChatEvent((event: ChatEvent) => {
            setState((previous) => applyEvent(previous, event));
        });

        const unsubscribePresence = transport.onPresence((participants) => {
            setParticipants(participants);
        });

        transport.connect(userId, userName);

        return () => {
            unsubscribeEvents();
            unsubscribePresence();
            transport.disconnect();
        };
    }, []);

    function sendMessage(text: string) {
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
        participants,
        sendMessage,
    };
}
