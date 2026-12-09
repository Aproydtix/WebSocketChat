import { useState } from "react";
import { useChat } from "./chat/useChat";

export default function App() {
    const [userId] = useState(() => crypto.randomUUID());
    const [userName] = useState(() => `Guest-${Math.floor(Math.random() * 1000)}`);
    const [text, setText] = useState("");

    const { messages, sendMessage } = useChat(userId, userName);

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        sendMessage(text);
        setText("");
    }

    return (
        <main>
            <h1>Simple Chat</h1>
            <p>You are: {userName}</p>

            <ul>
                {messages.map((message) => (
                    <li key={message.id}>
                        <strong>{message.authorName}:</strong> {message.text}
                    </li>
                ))}
            </ul>

            <form onSubmit={handleSubmit}>
                <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message..." />

                <button type="submit">Send</button>
            </form>
        </main>
    );
}
