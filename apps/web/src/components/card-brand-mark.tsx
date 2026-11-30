/** Tiny local brand marks for the mock Add card field — no icon pack. */

const SIZE = { w: 32, h: 20 };

function VisaMark() {
  return (
    <svg width={SIZE.w} height={SIZE.h} viewBox="0 0 32 20" aria-hidden="true" focusable="false">
      <rect width="32" height="20" rx="3" fill="#1A1F71" />
      <text
        x="16"
        y="13.5"
        textAnchor="middle"
        fill="#fff"
        fontSize="8"
        fontWeight="700"
        fontFamily="Arial, Helvetica, sans-serif"
        letterSpacing="0.5"
      >
        VISA
      </text>
    </svg>
  );
}

function MastercardMark() {
  return (
    <svg width={SIZE.w} height={SIZE.h} viewBox="0 0 32 20" aria-hidden="true" focusable="false">
      <rect width="32" height="20" rx="3" fill="#252525" />
      <circle cx="13" cy="10" r="6" fill="#EB001B" />
      <circle cx="19" cy="10" r="6" fill="#F79E1B" />
      <path d="M16 5.2a6 6 0 0 1 0 9.6 6 6 0 0 1 0-9.6Z" fill="#FF5F00" />
    </svg>
  );
}

function AmexMark() {
  return (
    <svg width={SIZE.w} height={SIZE.h} viewBox="0 0 32 20" aria-hidden="true" focusable="false">
      <rect width="32" height="20" rx="3" fill="#2E77BC" />
      <text
        x="16"
        y="13.5"
        textAnchor="middle"
        fill="#fff"
        fontSize="7"
        fontWeight="700"
        fontFamily="Arial, Helvetica, sans-serif"
        letterSpacing="0.3"
      >
        AMEX
      </text>
    </svg>
  );
}

function GenericCardMark() {
  return (
    <svg width={SIZE.w} height={SIZE.h} viewBox="0 0 32 20" aria-hidden="true" focusable="false">
      <rect width="32" height="20" rx="3" fill="#6b7280" />
      <rect x="0" y="5" width="32" height="4" fill="#9ca3af" />
      <rect x="4" y="13" width="10" height="2.5" rx="1" fill="#d1d5db" />
    </svg>
  );
}

export function CardBrandMark({ brand }: { brand: string }) {
  switch (brand) {
    case "Visa":
      return <VisaMark />;
    case "Mastercard":
      return <MastercardMark />;
    case "Amex":
      return <AmexMark />;
    default:
      return <GenericCardMark />;
  }
}
