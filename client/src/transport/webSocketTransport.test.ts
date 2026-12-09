import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { WebSocketTransport } from "./webSocketTransport";
import type { ChatEvent, Participant } from "../protocol/protocol";

/** A simple fake WebSocket that lets us control connection events. */
class MockWebSocket {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSING = 2;
    static CLOSED = 3;

    static instances: MockWebSocket[] = [];

    readyState = MockWebSocket.CONNECTING;

    onopen: ((event: Event) => void) | null = null;
    onmessage: ((event: MessageEvent) => void) | null = null;

    private url: string;
    sentMessages: string[] = [];

    constructor(url: string) {
        this.url = url;
        MockWebSocket.instances.push(this);
    }

    send(data: string) {
        this.sentMessages.push(data);
    }

    close() {
        this.readyState = MockWebSocket.CLOSED;
    }

    // Simulate a successful connection
    open() {
        this.readyState = MockWebSocket.OPEN;
        this.onopen?.(new Event("open"));
    }

    // Simulate receiving a message from the server
    receive(data: unknown) {
        this.onmessage?.({
            data: JSON.stringify(data),
        } as MessageEvent);
    }
}

describe("WebSocketTransport", () => {
    beforeEach(() => {
        MockWebSocket.instances = [];
        vi.stubGlobal("WebSocket", MockWebSocket);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("sends a join event when connected", () => {
        const transport = new WebSocketTransport("ws://localhost:8080");

        transport.connect("alice", "Alice");

        const socket = MockWebSocket.instances[0];

        // Connection hasn't opened yet
        expect(socket.sentMessages).toHaveLength(0);

        socket.open();

        expect(JSON.parse(socket.sentMessages[0])).toEqual({
            type: "join",
            id: "alice",
            name: "Alice",
        });
    });

    it("sends chat events", () => {
        const transport = new WebSocketTransport("ws://localhost:8080");

        transport.connect("alice", "Alice");

        const socket = MockWebSocket.instances[0];
        socket.open();

        const event: ChatEvent = {
            type: "message",
            id: "m1",
            author: "alice",
            authorName: "Alice",
            text: "Hello",
            sentAt: 1000,
        };

        transport.send(event);

        expect(JSON.parse(socket.sentMessages[1])).toEqual({
            type: "chat",
            event,
        });
    });

    it("notifies listeners of incoming chat events", () => {
        const transport = new WebSocketTransport("ws://localhost:8080");

        let received: ChatEvent | undefined;

        transport.onChatEvent((event) => {
            received = event;
        });

        transport.connect("alice", "Alice");

        const socket = MockWebSocket.instances[0];
        socket.open();

        const event: ChatEvent = {
            type: "message",
            id: "m1",
            author: "bob",
            authorName: "Bob",
            text: "Hello Alice",
            sentAt: 1000,
        };

        socket.receive({
            type: "chat",
            event,
        });

        expect(received).toEqual(event);
    });

    it("notifies listeners of presence updates", () => {
        const transport = new WebSocketTransport("ws://localhost:8080");

        let received: Participant[] = [];

        transport.onPresence((participants) => {
            received = participants;
        });

        transport.connect("alice", "Alice");

        const socket = MockWebSocket.instances[0];
        socket.open();

        const participants: Participant[] = [
            { id: "alice", name: "Alice" },
            { id: "bob", name: "Bob" },
        ];

        socket.receive({
            type: "presence",
            participants,
        });

        expect(received).toEqual(participants);
    });

    it("stops notifying a listener after unsubscribe", () => {
        const transport = new WebSocketTransport("ws://localhost:8080");

        let received = 0;

        const unsubscribe = transport.onChatEvent(() => {
            received++;
        });

        transport.connect("alice", "Alice");

        const socket = MockWebSocket.instances[0];
        socket.open();

        unsubscribe();

        socket.receive({
            type: "chat",
            event: {
                type: "message",
                id: "m1",
                author: "bob",
                authorName: "Bob",
                text: "Hello",
                sentAt: 1000,
            },
        });

        expect(received).toBe(0);
    });

    it("closes the WebSocket when disconnected", () => {
        const transport = new WebSocketTransport("ws://localhost:8080");

        transport.connect("alice", "Alice");

        const socket = MockWebSocket.instances[0];
        socket.open();

        transport.disconnect();

        expect(socket.readyState).toBe(MockWebSocket.CLOSED);
    });
});
