import type { Participant } from "../protocol/protocol";

interface ParticipantListProps {
    participants: Participant[];
    /** Used to mark the current user with "(You)". */
    userId: string;
}

export function ParticipantList({ participants, userId }: ParticipantListProps) {
    return (
        <ul className="participant-list">
            {participants.map((participant) => (
                <li key={participant.id} className="participant">
                    {participant.name}
                    {participant.id === userId && " (You)"}
                </li>
            ))}
        </ul>
    );
}

