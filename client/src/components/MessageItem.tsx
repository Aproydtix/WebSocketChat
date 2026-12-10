import { useState } from "react";

import type { ChatMessage } from "../protocol/protocol";
import { formatTime, renderWithLinks } from "./messageFormat";
import { MessageEditor } from "./MessageEditor";

interface MessageItemProps {
    message: ChatMessage;
    /** True when the current user wrote this message. Only then are Edit and Delete offered. */
    isOwn: boolean;
    onEdit: (messageId: string, text: string) => void;
    onDelete: (messageId: string) => void;
}

/**
 * One chat message. The header row holds the author, the Edit / Delete actions
 * (own messages only, revealed on hover or keyboard focus) and the time.
 */
export function MessageItem({ message, isOwn, onEdit, onDelete }: MessageItemProps) {
    const [isEditing, setIsEditing] = useState(false);

    const showActions = isOwn && !message.deleted && !isEditing;

    function saveEdit(newText: string) {
        // Don't bother everyone with an "edit" that changes nothing.
        if (newText !== message.text) {
            onEdit(message.id, newText);
        }
        setIsEditing(false);
    }

    return (
        <li className="message">
            <div className="message-header">
                <span className="message-author">{message.authorName}</span>

                {showActions && (
                    <span className="message-actions">
                        <button
                            type="button"
                            className="text-button"
                            onClick={() => setIsEditing(true)}
                            aria-label="Edit message"
                        >
                            Edit
                        </button>
                        <button
                            type="button"
                            className="text-button"
                            onClick={() => onDelete(message.id)}
                            aria-label="Delete message"
                        >
                            Delete
                        </button>
                    </span>
                )}

                <time className="message-time" dateTime={new Date(message.sentAt).toISOString()}>
                    {formatTime(message.sentAt)}
                </time>
            </div>

            {message.deleted ? (
                <p className="message-text message-deleted">This message was deleted</p>
            ) : isEditing ? (
                <MessageEditor initialText={message.text} onSave={saveEdit} onCancel={() => setIsEditing(false)} />
            ) : (
                <p className="message-text">
                    {renderWithLinks(message.text)}
                    {message.editedAt !== undefined && <span className="message-edited"> (edited)</span>}
                </p>
            )}
        </li>
    );
}

