// Small inline SVG icons. They use `currentColor`, so CSS controls their colour.

export function CloseIcon() {
    return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

export function PlusIcon() {
    return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

export function EmojiIcon() {
    return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="currentColor" />
            <circle cx="8.8" cy="10" r="1.3" fill="#fff" />
            <circle cx="15.2" cy="10" r="1.3" fill="#fff" />
            <path
                d="M8 14.2c1 1.6 2.3 2.4 4 2.4s3-.8 4-2.4"
                stroke="#fff"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
            />
        </svg>
    );
}

export function SendIcon() {
    return (
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="M2.5 20.5v-7l10-1.5-10-1.5v-7L22 12 2.5 20.5z" fill="currentColor" />
        </svg>
    );
}

export function InfoIcon() {
    return (
        <svg className="notice-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="currentColor" />
            <circle cx="12" cy="7.8" r="1.3" fill="#fff" />
            <path d="M12 11v6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

