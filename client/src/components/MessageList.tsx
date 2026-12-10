import { useEffect, useRef } from "react";

import type { ChatItem } from "../chat/chatItems";
import { MessageItem } from "./MessageItem";
import { NoticeItem } from "./NoticeItem";

interface MessageListProps {
    items: ChatItem[];
    userId: string;
    /** False while the Chat tab is hidden. Scrolling does nothing on a hidden element. */
    isVisible: boolean;
    onEdit: (messageId: string, text: string) => void;
    onDelete: (messageId: string) => void;
}

/** How close to the bottom (in px) still counts as "reading the latest messages". */
const NEAR_BOTTOM_PX = 80;

/** The scrolling list of messages and notices. Follows new messages unless the user scrolled up. */
export function MessageList({ items, userId, isVisible, onEdit, onDelete }: MessageListProps) {
    const listRef = useRef<HTMLDivElement>(null);
    const followNewMessages = useRef(true);

    // Remember whether the user is near the bottom, so new messages
    // don't pull them away from older ones they scrolled up to read.
    function handleScroll() {
        const list = listRef.current;
        if (!list) return;
        followNewMessages.current = list.scrollHeight - list.scrollTop - list.clientHeight < NEAR_BOTTOM_PX;
    }

    useEffect(() => {
        const list = listRef.current;
        if (list && isVisible && followNewMessages.current) {
            list.scrollTop = list.scrollHeight;
        }
    }, [items, isVisible]);

    return (
        <div
            ref={listRef}
            className="message-list"
            onScroll={handleScroll}
            role="log"
            aria-live="polite"
            aria-label="Chat messages"
        >
            <ul className="messages">
                {items.map((item) =>
                    item.kind === "message" ? (
                        <MessageItem
                            key={item.id}
                            message={item.message}
                            isOwn={item.message.author === userId}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ) : (
                        <NoticeItem key={item.id} notice={item.notice} />
                    ),
                )}
            </ul>
        </div>
    );
}

