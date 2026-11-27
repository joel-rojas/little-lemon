import ROUTES from "../app/routes";

// Single source of truth for the primary navigation. The header and the
// footer's doormat column render the same six destinations.
const navLinks = [
  { label: "Home", href: ROUTES.home },
  { label: "About", href: ROUTES.about },
  { label: "Menu", href: ROUTES.menu },
  { label: "Reservations", href: ROUTES.reservations },
  { label: "Order Online", href: ROUTES.orderOnline },
  { label: "Login", href: ROUTES.login },
];

export default navLinks;
