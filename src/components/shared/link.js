import "./link.css";

/**
 * Shared text link.
 *
 * Used by the header navigation and by every column of the footer, which in
 * the Figma differ only in font weight (nav 700, footer 500).
 *
 * Variants
 *   "nav"    - header navigation, Karla 700 / 18px
 *   "footer" - footer columns,    Karla 500 / 18px
 *   "plain"  - inherits type from its context
 *
 * When routing arrives in Phase 4 this is the single place that has to swap
 * its <a> for a react-router <Link>; nothing that consumes it needs to change.
 */
export default function Link({
  href,
  children,
  variant = "nav",
  current = false,
  external,
  className = "",
  ...rest
}) {
  // Anything pointing at another origin opens in a new tab. Callers can force
  // the behaviour either way by passing `external` explicitly.
  const isExternal =
    external ?? (typeof href === "string" && /^https?:\/\//i.test(href));

  const externalProps = isExternal
    ? { target: "_blank", rel: "noopener noreferrer" }
    : null;

  return (
    <a
      href={href}
      className={`link link--${variant}${className ? ` ${className}` : ""}`}
      aria-current={current ? "page" : undefined}
      {...externalProps}
      {...rest}
    >
      {children}
      {isExternal && (
        <span className="visually-hidden"> (opens in a new tab)</span>
      )}
    </a>
  );
}
