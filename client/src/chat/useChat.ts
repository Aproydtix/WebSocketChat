import { useEffect, useState } from "react";

import { applyEvent, initialChatState } from "../protocol/chatReducer";
import type { ChatEvent, Participant } from "../protocol/protocol";
import type { Transport } from "../transport/transport";
import { WebSocketTransport } from "../transport/webSocketTransport";

const SERVER_URL = "ws://localhost:8080";

/**
 * Connects to the chat server and exposes the chat state plus the actions a user can take.
 *
 * Actions never change the state directly. They send an event to the server, the server
 * relays it to everyone (including the sender), and the reducer applies it when it comes
 * back. That keeps every client's state produced by the same events in the same way.
 */
export function useChat(userId: string, userName: string) {
    // The lazy initializer creates the transport once. It does not connect yet.
    const [transport] = useState<Transport>(() => new WebSocketTransport(SERVER_URL));

    const [state, setState] = useState(initialChatState);
    const [participants, setParticipants] = useState<Participant[]>([]);

    useEffect(() => {
        const unsubscribeEvents = transport.onChatEvent((event) => {
            setState((previous) => applyEvent(previous, event));
        });
        const unsubscribePresence = transport.onPresence(setParticipants);

        transport.connect(userId, userName);

        // Runs when the component unmounts (and between React's dev-mode double mounts).
        return () => {
            unsubscribeEvents();
            unsubscribePresence();
            transport.disconnect();
        };
    }, [transport, userId, userName]);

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
        transport.send(event);
    }

    /** Replaces the text of one of your own messages. The reducer ignores edits to anyone else's. */
    function editMessage(messageId: string, text: string) {
        const trimmedText = text.trim();
        if (!trimmedText) return;

        const event: ChatEvent = {
            type: "edit",
            id: messageId,
            author: userId,
            text: trimmedText,
            editedAt: Date.now(),
        };
        transport.send(event);
    }

    /** Deletes one of your own messages. It stays in the list as a "deleted" placeholder. */
    function deleteMessage(messageId: string) {
        const event: ChatEvent = {
            type: "delete",
            id: messageId,
            author: userId,
            deletedAt: Date.now(),
        };
        transport.send(event);
    }

    return {
        messages: state.messages,
        participants,
        sendMessage,
        editMessage,
        deleteMessage,
    };
}
