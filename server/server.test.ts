import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { WebSocket, type RawData } from "ws";
import type { WebSocketServer } from "ws";

import { createChatServer } from "./server";

describe("Chat server", () => {
    let server: WebSocketServer;
    let clients: WebSocket[] = [];
    let serverUrl: string;

    beforeEach(async () => {
        clients = [];

        // Use port 0 so the operating system chooses an available port
        server = createChatServer(0);

        await new Promise<void>((resolve) => {
            server.once("listening", resolve);
        });

        const address = server.address();

        if (!address || typeof address === "string") {
            throw new Error("Could not determine server address");
        }

        serverUrl = `ws://localhost:${address.port}`;
    });

    afterEach(async () => {
        // Close all connected clients
        for (const client of clients) {
            if (client.readyState === WebSocket.OPEN || client.readyState === WebSocket.CONNECTING) {
                client.close();
            }
        }

        // Close the test server
        await new Promise<void>((resolve) => {
            server.close(() => resolve());
        });
    });

    async function connectClient(): Promise<WebSocket> {
        const client = new WebSocket(serverUrl);
        clients.push(client);

        await new Promise<void>((resolve, reject) => {
            client.once("open", resolve);
            client.once("error", reject);
        });

        return client;
    }

    function receiveMessage(client: WebSocket): Promise<unknown> {
        return new Promise((resolve) => {
            client.once("message", (data: RawData) => {
                resolve(JSON.parse(data.toString()));
            });
        });
    }

    async function receiveEvent(client: WebSocket, expectedType: string): Promise<any> {
        while (true) {
            const message = (await receiveMessage(client)) as {
                type: string;
            };

            if (message.type === expectedType) {
                return message;
            }
        }
    }

    async function join(client: WebSocket, id: string, name: string) {
        const response = receiveMessage(client);

        client.send(
            JSON.stringify({
                type: "join",
                id,
                name,
            }),
        );

        return response;
    }

    it("adds participants to the presence list", async () => {
        const alice = await connectClient();

        await join(alice, "alice", "Alice");

        const bobUpdate = receiveMessage(alice);

        const bob = await connectClient();

        // Prepare the listener before sending Bob's join event
        const bobResponse = receiveMessage(bob);

        bob.send(
            JSON.stringify({
                type: "join",
                id: "bob",
                name: "Bob",
            }),
        );

        const [alicePresence, bobPresence] = await Promise.all([bobUpdate, bobResponse]);

        const expectedPresence = {
            type: "presence",
            participants: [
                { id: "alice", name: "Alice" },
                { id: "bob", name: "Bob" },
            ],
        };

        expect(alicePresence).toEqual(expectedPresence);
        expect(bobPresence).toEqual(expectedPresence);
    });

    it("removes participants from the presence list when they disconnect", async () => {
        const alice = await connectClient();
        const bob = await connectClient();

        await join(alice, "alice", "Alice");

        const bobJoined = receiveEvent(alice, "presence");
        const bobPresence = receiveEvent(bob, "presence");

        bob.send(
            JSON.stringify({
                type: "join",
                id: "bob",
                name: "Bob",
            }),
        );

        await Promise.all([bobJoined, bobPresence]);

        // Listen for Alice's updated presence before Bob disconnects
        const updatedPresence = receiveMessage(alice);

        bob.close();

        const presence = await updatedPresence;

        expect(presence).toEqual({
            type: "presence",
            participants: [{ id: "alice", name: "Alice" }],
        });
    });

    it("relays chat messages to all connected participants", async () => {
        const alice = await connectClient();
        const bob = await connectClient();

        await join(alice, "alice", "Alice");

        const bobJoined = receiveEvent(alice, "presence");
        const bobPresence = receiveEvent(bob, "presence");

        bob.send(
            JSON.stringify({
                type: "join",
                id: "bob",
                name: "Bob",
            }),
        );

        await Promise.all([bobJoined, bobPresence]);

        const event = {
            type: "message",
            id: "m1",
            author: "alice",
            authorName: "Alice",
            text: "Hello Bob!",
            sentAt: 1000,
        };

        // Listen for the message on both clients
        const aliceMessage = receiveEvent(alice, "chat");
        const bobMessage = receiveEvent(bob, "chat");

        alice.send(
            JSON.stringify({
                type: "chat",
                event,
            }),
        );

        const expectedMessage = {
            type: "chat",
            event,
        };

        const [receivedByAlice, receivedByBob] = await Promise.all([aliceMessage, bobMessage]);

        expect(receivedByAlice).toEqual(expectedMessage);
        expect(receivedByBob).toEqual(expectedMessage);
    });
});
