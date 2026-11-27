// Single source of truth for every URL in the app. Importing these instead of
// writing path strings at each call site means a rename is one edit, and a typo
// is a build error rather than a link that silently 404s.
const ROUTES = {
  home: "/",
  about: "/about",
  menu: "/menu",
  reservations: "/reservations",
  reservationsConfirmed: "/reservations/confirmed",
  orderOnline: "/order-online",
  login: "/login",
};

export default ROUTES;
