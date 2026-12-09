import { describe, expect, it } from "vitest";
import { applyEvent, initialChatState } from "./chatReducer";
import type { ChatEvent } from "./protocol";

const msg = (id = "m1", author = "alice"): ChatEvent => ({
    type: "message",
    id,
    author,
    authorName: author,
    text: "hello",
    sentAt: 1000,
});

describe("applyEvent", () => {
    it("adds a message", () => {
        const state = applyEvent(initialChatState, msg());
        expect(state.messages).toHaveLength(1);
        expect(state.messages[0].text).toBe("hello");
    });

    it("ignores duplicate message ids", () => {
        const once = applyEvent(initialChatState, msg());
        const twice = applyEvent(once, msg());
        expect(twice.messages).toHaveLength(1);
    });

    it("edits own message and marks it edited", () => {
        let state = applyEvent(initialChatState, msg());
        state = applyEvent(state, { type: "edit", id: "m1", author: "alice", text: "hi", editedAt: 2000 });
        expect(state.messages[0].text).toBe("hi");
        expect(state.messages[0].editedAt).toBe(2000);
    });

    it("ignores edits from someone else", () => {
        let state = applyEvent(initialChatState, msg());
        state = applyEvent(state, { type: "edit", id: "m1", author: "bob", text: "hacked", editedAt: 2000 });
        expect(state.messages[0].text).toBe("hello");
    });

    it("ignores stale edits", () => {
        let state = applyEvent(initialChatState, msg());
        state = applyEvent(state, { type: "edit", id: "m1", author: "alice", text: "new", editedAt: 3000 });
        state = applyEvent(state, { type: "edit", id: "m1", author: "alice", text: "old", editedAt: 2000 });
        expect(state.messages[0].text).toBe("new");
    });

    it("deletes own message", () => {
        let state = applyEvent(initialChatState, msg());
        state = applyEvent(state, { type: "delete", id: "m1", author: "alice", deletedAt: 2000 });
        expect(state.messages[0].deleted).toBe(true);
        expect(state.messages[0].text).toBe("");
    });

    it("ignores deletes from someone else", () => {
        let state = applyEvent(initialChatState, msg());
        state = applyEvent(state, { type: "delete", id: "m1", author: "bob", deletedAt: 2000 });
        expect(state.messages[0].deleted).toBeUndefined();
    });

    it("does not let an edit resurrect a deleted message", () => {
        let state = applyEvent(initialChatState, msg());
        state = applyEvent(state, { type: "delete", id: "m1", author: "alice", deletedAt: 2000 });
        state = applyEvent(state, { type: "edit", id: "m1", author: "alice", text: "back", editedAt: 3000 });
        expect(state.messages[0].deleted).toBe(true);
        expect(state.messages[0].text).toBe("");
    });

    it("does not mutate the previous state", () => {
        const before = applyEvent(initialChatState, msg());
        applyEvent(before, { type: "delete", id: "m1", author: "alice", deletedAt: 2000 });
        expect(before.messages[0].deleted).toBeUndefined();
    });
});
