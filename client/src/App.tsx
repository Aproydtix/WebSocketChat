import { useEffect, useRef, useState } from "react";

export default function App() {
    const socketRef = useRef<WebSocket | null>(null);
    const [messages, setMessages] = useState<string[]>([]);

    useEffect(() => {
        const socket = new WebSocket("ws://localhost:8080");
        socket.onmessage = (e) => setMessages((prev) => [...prev, e.data]);
        socketRef.current = socket;
        return () => socket.close(); // cleanup when the component unmounts
    }, []);

    // "Hello World" button
    return (
        <div>
            <button onClick={() => socketRef.current?.send("hello!")}>Say hello</button>
            <ul>
                {messages.map((m, i) => (
                    <li key={i}>{m}</li>
                ))}
            </ul>
        </div>
    );
}
