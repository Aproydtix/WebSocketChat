import type { ChatMessage, Participant } from "../protocol/protocol";

/**
 * A local entry in the chat such as "Marcus joined".
 * Notices are worked out on each client from presence changes. They are never sent over the wire.
 */
export interface Notice {
    id: string;
    text: string;
    at: number; // ms since epoch
}

/** One row in the chat list: either a real message or a local notice. */
export type ChatItem =
    | { kind: "message"; id: string; at: number; message: ChatMessage }
    | { kind: "notice"; id: string; at: number; notice: Notice };

/** Interleaves messages and notices into one timeline, oldest first. */
export function mergeChatItems(messages: ChatMessage[], notices: Notice[]): ChatItem[] {
    const items: ChatItem[] = [
        ...messages.map((message): ChatItem => ({ kind: "message", id: message.id, at: message.sentAt, message })),
        ...notices.map((notice): ChatItem => ({ kind: "notice", id: notice.id, at: notice.at, notice })),
    ];

    // Array.sort is stable, so items with the same time keep their arrival order.
    return items.sort((a, b) => a.at - b.at);
}

/**
 * Compares two participant lists and returns a notice for everyone who joined or left.
 *
 * - The very first list (`previous` is empty) is treated as a baseline: people who were
 *   already in the room did not just join.
 * - `selfId` is never reported, because you don't need to be told that you joined.
 */
export function createPresenceNotices(
    previous: Participant[],
    current: Participant[],
    selfId: string,
    now: number,
): Notice[] {
    if (previous.length === 0) return [];

    const previousIds = new Set(previous.map((p) => p.id));
    const currentIds = new Set(current.map((p) => p.id));

    const joined = current.filter((p) => !previousIds.has(p.id) && p.id !== selfId);
    const left = previous.filter((p) => !currentIds.has(p.id) && p.id !== selfId);

    return [
        ...joined.map((p) => ({ id: crypto.randomUUID(), text: `${p.name} joined`, at: now })),
        ...left.map((p) => ({ id: crypto.randomUUID(), text: `${p.name} left`, at: now })),
    ];
}
