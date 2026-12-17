export default function Badge({ size = 48 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 64 72" aria-label="Elitz School badge">
            <path
                d="M32 3 L59 12 V36 C59 52 47 63 32 69 C17 63 5 52 5 36 V12 Z"
                fill="#1d4ed8"
                stroke="#0b2a6f"
                strokeWidth="3"
            />
            <path d="M32 9 L53 16 V36 C53 48 44 57 32 63 C20 57 11 48 11 36 V16 Z" fill="#ffffff" />
            <text
                x="32"
                y="42"
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="26"
                fontWeight="700"
                fill="#0b2a6f"
            >
                E
            </text>
            <path d="M32 14 l2.2 4.4 4.8.7 -3.5 3.4 .8 4.8 -4.3-2.3 -4.3 2.3 .8-4.8 -3.5-3.4 4.8-.7z" fill="#1d4ed8" />
        </svg>
    );
}