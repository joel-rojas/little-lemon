import { Link as RouterLink } from "react-router-dom";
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
 * Routing (Phase 4): an in-app path renders react-router's <Link>, so it
 * navigates without a full page load. Anything with a scheme — http(s), mailto,
 * tel — stays a plain <a>, because the router cannot handle those. This is the
 * only place that distinction is made; callers keep passing `href` either way.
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
  const isHttp = typeof href === "string" && /^https?:\/\//i.test(href);
  const isExternal = external ?? isHttp;

  // Routed only for app-relative paths. "//host" is protocol-relative and
  // leaves the origin, so it is excluded.
  const isRouted =
    typeof href === "string" && href.startsWith("/") && !href.startsWith("//");

  const shared = {
    className: `link link--${variant}${className ? ` ${className}` : ""}`,
    "aria-current": current ? "page" : undefined,
    ...rest,
  };

  if (isRouted) {
    return (
      <RouterLink to={href} {...shared}>
        {children}
      </RouterLink>
    );
  }

  const externalProps = isExternal
    ? { target: "_blank", rel: "noopener noreferrer" }
    : null;

  return (
    <a href={href} {...externalProps} {...shared}>
      {children}
      {isExternal && (
        <span className="visually-hidden"> (opens in a new tab)</span>
      )}
    </a>
  );
}
