import logoUrl from "../../assets/Logo.svg";

/**
 * Little Lemon wordmark.
 *
 * Imported as a URL and rendered through <img> rather than via SVGR's
 * `ReactComponent` export, for two reasons:
 *
 *  1. react-scripts 5's Jest transform fabricates SVG elements with
 *     `$$typeof: Symbol.for('react.element')`. React 19 renamed that symbol,
 *     so every test rendering this component crashed with "A React Element
 *     from an older version of React was rendered."
 *  2. Logo.svg is a base64 bitmap wrapped in an <svg>, not vector artwork,
 *     so inlining it bought nothing - it cannot be recoloured with
 *     currentColor and only bloated the bundle.
 *
 * `alt` defaults to the brand name. Pass alt="" where an ancestor link
 * already carries the accessible name.
 */
export default function Logo({ alt = "Little Lemon", className = "" }) {
  return <img src={logoUrl} alt={alt} className={className} />;
}
