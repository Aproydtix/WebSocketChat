import { useState, type KeyboardEvent, type SubmitEvent } from "react";

import { EmojiIcon, PlusIcon, SendIcon } from "./icons";

/** The box at the bottom of the chat for writing a new message. Enter sends, Shift+Enter adds a line. */
export function MessageComposer({ onSend }: { onSend: (text: string) => void }) {
    const [text, setText] = useState("");
    const canSend = text.trim().length > 0;

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        onSend(text);
        setText("");
    }

    function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
        // Ignore Enter while an input method editor (e.g. Japanese input) is composing text.
        if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
        }
    }

    return (
        <form className="composer" onSubmit={handleSubmit}>
            <textarea
                className="composer-input"
                value={text}
                rows={2}
                placeholder="Write to everyone"
                aria-label="Message"
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
            />
            <div className="composer-actions">
                {/* Present in the mockup but out of scope for now, so inert. */}
                <button type="button" className="icon-button" disabled aria-label="Attach file" title="Coming soon">
                    <PlusIcon />
                </button>
                <button type="button" className="icon-button" disabled aria-label="Insert emoji" title="Coming soon">
                    <EmojiIcon />
                </button>
                <button type="submit" className="icon-button send-button" disabled={!canSend} aria-label="Send message">
                    <SendIcon />
                </button>
            </div>
        </form>
    );
}

