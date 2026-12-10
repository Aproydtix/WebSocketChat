import { describe, expect, it } from "vitest";

import type { ChatMessage } from "../protocol/protocol";
import { createPresenceNotices, mergeChatItems } from "./chatItems";

const alice = { id: "a", name: "Alice" };
const bob = { id: "b", name: "Bob" };
const carol = { id: "c", name: "Carol" };

describe("createPresenceNotices", () => {
    it("reports someone who joined", () => {
        const notices = createPresenceNotices([alice], [alice, bob], alice.id, 1000);
        expect(notices.map((n) => n.text)).toEqual(["Bob joined"]);
    });

    it("reports someone who left", () => {
        const notices = createPresenceNotices([alice, bob], [alice], alice.id, 1000);
        expect(notices.map((n) => n.text)).toEqual(["Bob left"]);
    });

    it("treats the first list as a baseline", () => {
        const notices = createPresenceNotices([], [alice, bob], alice.id, 1000);
        expect(notices).toEqual([]);
    });

    it("never reports the current user", () => {
        const notices = createPresenceNotices([bob], [bob, alice], alice.id, 1000);
        expect(notices).toEqual([]);
    });

    it("reports several changes at once", () => {
        const notices = createPresenceNotices([alice, bob], [alice, carol], alice.id, 1000);
        expect(notices.map((n) => n.text)).toEqual(["Carol joined", "Bob left"]);
    });
});

describe("mergeChatItems", () => {
    it("orders messages and notices by time", () => {
        const message: ChatMessage = { id: "m1", author: "a", authorName: "Alice", text: "hi", sentAt: 2000 };
        const notices = [
            { id: "n1", text: "Bob joined", at: 1000 },
            { id: "n2", text: "Bob left", at: 3000 },
        ];

        const items = mergeChatItems([message], notices);

        expect(items.map((item) => item.id)).toEqual(["n1", "m1", "n2"]);
    });
});
