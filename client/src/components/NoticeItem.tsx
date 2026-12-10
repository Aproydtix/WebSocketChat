import type { Notice } from "../chat/chatItems";
import { InfoIcon } from "./icons";
import { formatTime } from "./messageFormat";

/** A local system row such as "Marcus joined". */
export function NoticeItem({ notice }: { notice: Notice }) {
    return (
        <li className="notice">
            <InfoIcon />
            <span className="notice-text">{notice.text}</span>
            <time className="message-time" dateTime={new Date(notice.at).toISOString()}>
                {formatTime(notice.at)}
            </time>
        </li>
    );
}

