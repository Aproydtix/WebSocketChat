export type UserId = string;

export interface ChatMessage {
    id: string;
    author: UserId;
    authorName: string;
    text: string;
    sentAt: number; // creation time, ms since epoch
    editedAt?: number; // set once edited
    deleted?: boolean; // flag used to clear original message and stop further changes
    deletedAt?: number; // Currently unlikely to be used, kept as something you'd want for logging in a real app
}

/** A new message was sent. */
export interface ChatMessageEvent {
    type: "message";
    id: string;
    author: UserId;
    authorName: string;
    text: string;
    sentAt: number;
}

/** The author edited the text of one of their previous messages. */
export interface ChatEditEvent {
    type: "edit";
    id: string;
    author: UserId;
    text: string;
    editedAt: number;
}

/** The author deleted a message. It will remain in the chat but shown as deleted with contents removed. */
export interface ChatDeleteEvent {
    type: "delete";
    id: string;
    author: UserId;
    deletedAt: number;
}

/** Union of possible event types. */
export type ChatEvent = ChatMessageEvent | ChatEditEvent | ChatDeleteEvent;

export interface Participant {
    id: string;
    name: string;
}

export type ServerEvent =
    | {
          type: "chat";
          event: ChatEvent;
      }
    | {
          type: "presence";
          participants: Participant[];
      };
