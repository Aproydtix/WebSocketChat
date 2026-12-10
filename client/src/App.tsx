import { useMemo, useState } from "react";

import "./App.css";
import { mergeChatItems } from "./chat/chatItems";
import { useChat } from "./chat/useChat";
import { usePresenceNotices } from "./chat/usePresenceNotices";
import { ChatDialog } from "./components/ChatDialog";

const DIALOG_TITLE = "Status meeting standup";

export default function App() {
    // Identity is random per page load, which makes testing with several windows easy.
    const [userId] = useState(() => crypto.randomUUID());
    const [userName] = useState(() => `Guest-${Math.floor(Math.random() * 1000)}`);

    // The chat lives here rather than inside the dialog, so closing the dialog doesn't disconnect.
    const { messages, participants, sendMessage, editMessage, deleteMessage } = useChat(userId, userName);
    const notices = usePresenceNotices(participants, userId);
    const items = useMemo(() => mergeChatItems(messages, notices), [messages, notices]);

    const [isDialogOpen, setIsDialogOpen] = useState(true);

    return (
        <div className="app">
            <button
                className="toggle-button"
                onClick={() => setIsDialogOpen((open) => !open)}
                aria-expanded={isDialogOpen}
            >
                Chat
            </button>

            {isDialogOpen && (
                <ChatDialog
                    title={DIALOG_TITLE}
                    userId={userId}
                    participants={participants}
                    items={items}
                    onSend={sendMessage}
                    onEdit={editMessage}
                    onDelete={deleteMessage}
                    onClose={() => setIsDialogOpen(false)}
                />
            )}
        </div>
    );
}

