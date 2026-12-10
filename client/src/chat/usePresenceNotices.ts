import { useEffect, useRef, useState } from "react";

import type { Participant } from "../protocol/protocol";
import { createPresenceNotices, type Notice } from "./chatItems";

/** Keeps a growing list of "X joined" / "X left" notices, based on changes to the participant list. */
export function usePresenceNotices(participants: Participant[], selfId: string): Notice[] {
    const [notices, setNotices] = useState<Notice[]>([]);
    const previousParticipants = useRef<Participant[]>([]);

    useEffect(() => {
        const created = createPresenceNotices(previousParticipants.current, participants, selfId, Date.now());
        previousParticipants.current = participants;

        if (created.length > 0) {
            setNotices((existing) => [...existing, ...created]);
        }
    }, [participants, selfId]);

    return notices;
}
