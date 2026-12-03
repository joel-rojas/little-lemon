# Little Lemon

A table-reservation site for a fictional Mediterranean restaurant in Chicago,
built from a Figma design as the capstone for Meta's Front-End Developer
certificate.

Create React App 5 · React 19 · React Router 6 · plain CSS, no UI framework.

## Running it

```bash
npm install
npm start          # http://localhost:3000
npm test           # watch mode
npm run build      # production bundle into build/
```

To run the suite once and exit, the way CI does:

```bash
CI=true npx react-scripts test
```

Use `react-scripts test` rather than calling Jest directly — a bare `npx jest`
skips CRA's Babel configuration and every suite fails to parse.

## How it is laid out

```
src/
  app/        App shell, routes, the router's scroll-and-focus behaviour
  features/
    booking/  the reservation form, its validation, storage and confirmation
    home/     hero, specials, testimonials, about
  layout/     Header, Nav, Footer
  pages/      ComingSoon and NotFound
  shared/     Button, Dropdown, Link, icons, hooks, contact details, tokens
```

Design tokens — colour, type scale, spacing, the container widths — live in
`src/index.css` as custom properties. Components read those rather than
hard-coding values.

## The booking API

The course supplies `fetchAPI` and `submitAPI` as a classic script, loaded in
`public/index.html`:

```html
<script src="https://cdn.jsdelivr.net/gh/courseraap/capstone@main/api.js"></script>
```

Two things to know about it.

**It is not on `window`.** A top-level `const` in a classic script creates a
script-scoped binding, so `window.fetchAPI` is `undefined` even when the script
loaded fine. Call the bare identifier, and test for it with
`typeof fetchAPI === "function"` — anything else throws a `ReferenceError`.

**This is the jsDelivr mirror, not the URL the course gives.** The course points
at `raw.githubusercontent.com`, which serves the file as `text/plain` with
`nosniff`; Chrome blocks that with `ERR_BLOCKED_BY_ORB` and the booking page
dies. The mirror is byte-identical (same SHA-256) and served as JavaScript.

If the script fails to load, the booking page says so and points the guest at
the phone number instead of rendering a broken form.

In tests, `src/setupTests.js` defines both functions as Jest mocks, because
jsdom never loads the script.

## Deploying

The app uses client-side routing, so **every path must serve `index.html`**.
Without that rule, `/reservations` returns 404 on a reload or a shared link —
a plain static server does not do this for you.

`public/_redirects` carries the rule for Netlify and Cloudflare Pages. For
other hosts:

| Host | Rule |
|---|---|
| Netlify, Cloudflare Pages | `public/_redirects` (already here) |
| Vercel | `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }` |
| nginx | `try_files $uri /index.html;` |
| Apache | `FallbackResource /index.html` |
| GitHub Pages | no server rewrites; needs the `404.html` copy trick |

`npm run build` assumes the site is served from the domain root. To host it
under a sub-path, set `homepage` in `package.json`.

The canonical and Open Graph URLs in `public/index.html` point at
`www.littlelemon.example.com` — a placeholder, since the site has no real
domain. Change them before any deployment you want indexed.

## Accessibility

The design was followed closely, with two deliberate departures where it failed
WCAG AA as text: the specials price and the About heading are darkened. Both
are single custom properties (`--color-salmon-text`, `--color-yellow-text`), so
reverting is a two-line change.

Audited with axe-core across every route, at mobile, tablet and desktop widths,
including the form mid-error and the dropdown open. Checked by hand for
keyboard reachability and visible focus.

## Tests

150 tests across 6 suites, covering the validation rules one at a time, the
HTML5 constraint attributes, session persistence, the reducer, the dropdown's
keyboard behaviour, routing, and the booking API being unavailable.
