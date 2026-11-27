import { Link as RouterLink } from "react-router-dom";
import "./button.css";

/**
 * Shared button.
 *
 * Variants observed in the Figma file:
 *   "primary" - #F4CE14 fill, #000000 label, Karla 700 / 16px
 *   "pill"    - #EDEFEE fill, #495E57 label, Karla 800 / 16px (the mobile
 *               "Order for delivery" category chips)
 *
 * Sizes, each taken from a drawn instance:
 *   "sm" - mobile Button/Primary, 148x35, radius 16
 *   "md" - desktop hero "Reserve a Table", 170x42, radius 12
 *   "lg" - desktop highlights "Online Menu", 200x60, radius 12
 *
 * Renders a <button> by default. Pass `href` and it renders a link instead,
 * which is what the navigational calls-to-action ("Reserve a Table") need:
 * they move the user to another page rather than performing an action. An
 * in-app path uses react-router's <Link>; anything with a scheme stays an <a>.
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  type,
  className = "",
  ...rest
}) {
  const classes = [
    "btn",
    `btn--${variant}`,
    variant === "pill" ? null : `btn--${size}`,
    className || null,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    const isRouted = href.startsWith("/") && !href.startsWith("//");
    if (isRouted) {
      return (
        <RouterLink to={href} className={classes} {...rest}>
          {children}
        </RouterLink>
      );
    }
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    // An explicit type is required: a <button> inside a form defaults to
    // "submit", which silently submits the form on click.
    <button type={type || "button"} className={classes} {...rest}>
      {children}
    </button>
  );
}
