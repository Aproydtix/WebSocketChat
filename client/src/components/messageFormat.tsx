/** Formats a timestamp as HH:MM (24h), matching the mockup. */
export function formatTime(timestamp: number): string {
    const date = new Date(timestamp);
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
}

// Splitting on a capturing group puts the matched URLs at the odd indices.
const URL_PATTERN = /(https?:\/\/\S+)/;

/**
 * Turns http(s) URLs in plain text into links.
 *
 * Everything goes through React, so message text is escaped and cannot inject HTML.
 * Only http(s) matches become links, which rules out javascript: URLs.
 */
export function renderWithLinks(text: string) {
    return text.split(URL_PATTERN).map((part, index) =>
        index % 2 === 1 ? (
            <a key={index} href={part} target="_blank" rel="noopener noreferrer">
                {part}
            </a>
        ) : (
            part
        ),
    );
}

