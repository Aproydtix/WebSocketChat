import { useState } from "react";

import type { ChatItem } from "../chat/chatItems";
import type { Participant } from "../protocol/protocol";
import { CloseIcon } from "./icons";
import { MessageComposer } from "./MessageComposer";
import { MessageList } from "./MessageList";
import { ParticipantList } from "./ParticipantList";

type Tab = "participants" | "chat";

interface ChatDialogProps {
    title: string;
    userId: string;
    participants: Participant[];
    items: ChatItem[];
    onSend: (text: string) => void;
    onEdit: (messageId: string, text: string) => void;
    onDelete: (messageId: string) => void;
    onClose: () => void;
}

/** The dialog frame: title, close button, the two tabs, and whichever panel is selected. */
export function ChatDialog({ title, userId, participants, items, onSend, onEdit, onDelete, onClose }: ChatDialogProps) {
    const [activeTab, setActiveTab] = useState<Tab>("chat");

    return (
        <section className="dialog" aria-labelledby="dialog-title">
            <header className="dialog-header">
                <h1 id="dialog-title" className="dialog-title">
                    {title}
                </h1>
                <button className="icon-button" onClick={onClose} aria-label="Close">
                    <CloseIcon />
                </button>
            </header>

            <div className="tabs" role="tablist" aria-label="Meeting panels">
                <button
                    role="tab"
                    id="tab-participants"
                    aria-selected={activeTab === "participants"}
                    aria-controls="panel-participants"
                    className="tab"
                    onClick={() => setActiveTab("participants")}
                >
                    Participants ({participants.length})
                </button>
                <button
                    role="tab"
                    id="tab-chat"
                    aria-selected={activeTab === "chat"}
                    aria-controls="panel-chat"
                    className="tab"
                    onClick={() => setActiveTab("chat")}
                >
                    Chat
                </button>
            </div>

            {/* Both panels stay mounted (just hidden) so a half-typed message survives a tab switch. */}
            <div
                role="tabpanel"
                id="panel-participants"
                aria-labelledby="tab-participants"
                className="panel"
                hidden={activeTab !== "participants"}
            >
                <ParticipantList participants={participants} userId={userId} />
            </div>
            <div
                role="tabpanel"
                id="panel-chat"
                aria-labelledby="tab-chat"
                className="panel"
                hidden={activeTab !== "chat"}
            >
                <MessageList
                    items={items}
                    userId={userId}
                    isVisible={activeTab === "chat"}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
                <MessageComposer onSend={onSend} />
            </div>
        </section>
    );
}

