# Simple Chat

A small real-time chat with multiple participants.
Messages, presence, editing, and deleting all update live across every open window.

## Running it

You need [Node.js](https://nodejs.org) (current LTS) and npm.

Start the server and the client in two terminals:

```bash
# Terminal 1: chat server on ws://localhost:8080
cd server
npm install
npm run dev

# Terminal 2: web client on http://localhost:5173
cd client
npm install
npm run dev
```

You can also run tests with `npm test` in the server or client folder.

Open <http://localhost:5173> in two or more browser windows to chat with yourself.
Each page load joins as a new random guest (`Guest-123`).

## Using it

- **Send:** type and press Enter. Shift+Enter adds a new line.
- **Edit / Delete:** hover one of your own messages and use **Edit** or **Delete** to alter your message.
- **Presence:** the Participants tab lists who is in the session. "X joined" and "X left" rows appear in the chat.

## Architecture

Option A: client-server.
Each client holds one WebSocket connection to a small Node server, which relays events between everyone.
Everything is sent as JSON over WebSocket.
I'm new to this tech stack, and given the limited time I went with what seemed like the simplest option.

The idea is that the chat state is only ever changed by applying events through the reducer.
A user action creates an event and sends it to the server. The server relays it back to everyone, including the sender, and each client applies it with the same reducer.
Because the reducer has no network or UI code, it is easy to test.

- `edit` and `delete` are separate events that point at a message by `id`.
- The reducer ignores an `edit` or `delete` whose `author` doesn't match the message's author.
- An edit older than an existing edit is ignored. Edits set `editedAt`, which is how clients show "(edited)".
- The message stays in the list with `deleted: true` and its text cleared, so clients can show "This message was deleted". A deleted message cannot be edited again.
- Duplicate events are ignored, checked by `id`.

Participants are tracked by the server and relayed to clients.

## Message protocol

### Client to server

| Message                                    | Meaning                                                |
| ------------------------------------------ | ------------------------------------------------------ |
| `{ "type": "join", "id", "name" }`         | First message after connecting. Announces who you are. |
| `{ "type": "chat", "event": <ChatEvent> }` | A chat event to relay to everyone.                     |

### Server to client

| Message                                         | Meaning                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------- |
| `{ "type": "presence", "participants": [...] }` | The full list of people connected. Sent whenever someone joins or leaves. |
| `{ "type": "chat", "event": <ChatEvent> }`      | A chat event from any participant (including yourself).                   |

### Chat events

| Event     | Fields                                         | Meaning                                           |
| --------- | ---------------------------------------------- | ------------------------------------------------- |
| `message` | `id`, `author`, `authorName`, `text`, `sentAt` | A new message. `id` is a UUID made by the sender. |
| `edit`    | `id`, `author`, `text`, `editedAt`             | New text for the message with this `id`.          |
| `delete`  | `id`, `author`, `deletedAt`                    | The message with this `id` was deleted.           |

## Testing strategy

- Unit tests (Vitest):
    - `chatReducer.test.ts` covers adding messages, duplicates, edits, stale edits, deletes, the author check, and that state is never mutated.
    - `chatItems.test.ts` covers the join/leave notice logic and timeline ordering.
    - `webSocketTransport.test.ts` covers transport logic using a mock webSocket, with chat events, subscribing, unsubscribing, disconnects, and presence.
- React components and the server are not automatically tested. I checked them manually with several browser windows.

## Edge cases

- **Disconnect and reconnect:** If the connection drops, the client doesn't retry and the server removes the participant. Reloading gives you a new user.
  With more time: rejoin automatically using a stored identity.
- **New participants and history:** The server doesn't store messages, so someone who joins later on only sees messages sent after they joined.
  With more time: the server keeps a history with a limit and syncs it on join. Ideally it would only sync the latest few messages and dynamically load the rest as you scroll up.
- **Large message volumes:** All messages are kept in one array and all are rendered. The reducer looks messages up linearly, and each event copies the array.
  With more time: Similar to the history, a dynamic list that only loads a section of the history would help solve this.

## Trade-offs and known issues

- **No authentication:** The server trusts the author, so a modified client could pretend to be someone else.
- **The server doesn't validate chat events:** It relays whatever it receives. A real server would have better checks in place.
- **Delete has no confirmation or undo:** Limited time, limited functionality.
- **Edit and Delete appear on hover:** If touch was to be introduced a tap or hold to reveal extra options would make sense.
- **Timeline order uses clocks:** Messages and notices are sorted by timestamp from the client, so if the timestamp is wrong, the chat will be out of order.
- **Hard-coded server address:** `ws://localhost:8080`, simply because this is a local home test.
- **The attach and emoji buttons:** These are in the design, but have no functionality.
- **Presence is by connection:** Two tabs from the same person show up as two participants.
- **Lots of small things:** There will inevitably be issues. The chat accepts basically any message length for example.

## Time spent and final thoughts

I spent about 8 hours working on this.
As someone who has mostly worked on gameplay programming, there are many aspects of this that was new to me.
As such, I discussed with an AI what the best tech stack would be for me, and asked for guidance along the way.
I must also admit the final stretch ended up taking too long, and as I was running out of time I opted to use AI to do the React components and final App logic.

