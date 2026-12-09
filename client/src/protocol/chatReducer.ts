import type { ChatEvent, ChatMessage } from "./protocol";

export interface ChatState {
    messages: ChatMessage[];
}

export const initialChatState: ChatState = { messages: [] };

export function applyEvent(state: ChatState, event: ChatEvent): ChatState {
    switch (event.type) {
        case "message": {
            // Ignore duplicates (reconnects, sync, double delivery)
            if (state.messages.some((m) => m.id === event.id)) return state;

            // Send message
            const message: ChatMessage = {
                id: event.id,
                author: event.author,
                authorName: event.authorName,
                text: event.text,
                sentAt: event.sentAt,
            };
            return { messages: [...state.messages, message] };
        }
        case "edit":
            return updateMessage(state, event.id, event.author, (m) => {
                if (m.deleted) return m; // deleted messages can't be edited
                if (m.editedAt != undefined && event.editedAt <= m.editedAt) return m; // stale edit

                // Edit message text and edit timestamp
                return { ...m, text: event.text, editedAt: event.editedAt };
            });
        case "delete":
            return updateMessage(state, event.id, event.author, (m) =>
                // Wipe text and mark as deleted
                m.deleted ? m : { ...m, text: "", deleted: true, deletedAt: event.deletedAt },
            );
    }
}

function updateMessage(
    state: ChatState,
    id: string,
    author: string,
    update: (m: ChatMessage) => ChatMessage,
): ChatState {
    // Can't find message
    const index = state.messages.findIndex((m) => m.id === id);
    if (index === -1) return state;

    // Can't alter other user's message
    const existing = state.messages[index];
    if (existing.author !== author) return state;

    // Update message using function
    const updated = update(existing);
    if (updated === existing) return state;

    // Replace message in data
    const messages = [...state.messages];
    messages[index] = updated;
    return { messages };
}
