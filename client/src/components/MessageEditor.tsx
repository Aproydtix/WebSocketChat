import { useEffect, useRef, useState, type KeyboardEvent } from "react";

interface MessageEditorProps {
    initialText: string;
    onSave: (text: string) => void;
    onCancel: () => void;
}

/** Inline editor shown in place of a message's text. Enter saves, Escape cancels. */
export function MessageEditor({ initialText, onSave, onCancel }: MessageEditorProps) {
    const [text, setText] = useState(initialText);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const canSave = text.trim().length > 0;

    // Focus the box with the caret at the end, ready to type.
    useEffect(() => {
        const input = inputRef.current;
        if (!input) return;
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
    }, []);

    function save() {
        if (canSave) onSave(text.trim());
    }

    function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
        } else if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            save();
        }
    }

    return (
        <div className="editor">
            <textarea
                ref={inputRef}
                className="editor-input"
                value={text}
                rows={2}
                aria-label="Edit message"
                onChange={(e) => setText(e.target.value)}
                onKeyDown={handleKeyDown}
            />
            <div className="editor-actions">
                <button type="button" className="text-button editor-save" onClick={save} disabled={!canSave}>
                    Save
                </button>
                <button type="button" className="text-button" onClick={onCancel}>
                    Cancel
                </button>
            </div>
        </div>
    );
}

