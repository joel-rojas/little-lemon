// Single source of truth for the app's URLs.
const ROUTE_LIST = [
  { id: "home", path: "/", label: "Home", inNav: true },
  { id: "about", path: "/about", label: "About", inNav: true },
  { id: "menu", path: "/menu", label: "Menu", inNav: true },
  { id: "reservations", path: "/reservations", label: "Reservations", inNav: true },
  { id: "orderOnline", path: "/order-online", label: "Order Online", inNav: true },
  { id: "login", path: "/login", label: "Login", inNav: true },
  { id: "reservationsConfirmed", path: "/reservations/confirmed", inNav: false },
];

export const ROUTES = Object.freeze(
  Object.fromEntries(ROUTE_LIST.map(({ id, path }) => [id, path]))
);

export const NAV_LINKS = Object.freeze(
  ROUTE_LIST.filter(({ inNav }) => inNav).map(({ label, path }) => ({
    label,
    href: path,
  }))
);

export default ROUTES;
