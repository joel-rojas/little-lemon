/** Small 17x11 glyph that follows "Order a delivery" on a specials card. */
export default function DeliveryIcon() {
  return (
    <svg
      className="delivery-icon"
      viewBox="0 0 17 11"
      aria-hidden="true"
      focusable="false"
      width="17"
      height="11"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 3h7v5H1z" />
        <path d="M8 4.5h3.2L14.6 7v1H8z" />
        <path d="M1 8h.8M14.6 8h1.4" />
      </g>
      <circle cx="4" cy="9" r="1.4" fill="currentColor" />
      <circle cx="12.4" cy="9" r="1.4" fill="currentColor" />
    </svg>
  );
}
