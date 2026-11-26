function BasketIcon() {
  return (
    <svg className="nav__icon nav__icon--basket" viewBox="0 0 46 44" aria-hidden="true" focusable="false">
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="3.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 17 23 5.5 32 17" />
        <path d="M4.5 17h37" />
        <path d="M5.5 17.5 9.5 32a3 3 0 0 0 2.9 2.2H29" />
        <path d="M40.5 17.5 38.6 25" />
      </g>
      <circle cx="21" cy="25.5" r="4.3" fill="currentColor" />
      <g strokeLinecap="round" fill="none">
        <path d="M34.5 27v12M28.5 33h12" stroke="var(--color-white)" strokeWidth="8" />
        <path d="M34.5 27v12M28.5 33h12" stroke="currentColor" strokeWidth="4.4" />
      </g>
    </svg>
  );
}

export default BasketIcon;