import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import { NAV_LINKS } from "./routes";

// Written out, not derived: this has to fail if NAV_LINKS changes.
const DESTINATIONS = [
  "Home",
  "About",
  "Menu",
  "Reservations",
  "Order Online",
  "Login",
];

// App holds the routes but not the router: the real one is a BrowserRouter in
// index.js, and tests supply a MemoryRouter so any route can be rendered
// directly.
// Same v7 future flags as the real router in index.js, so tests exercise the
// behaviour production gets.
const ROUTER_FUTURE = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

function renderAt(path = "/", state) {
  return render(
    <MemoryRouter
      initialEntries={[state ? { pathname: path, state } : path]}
      future={ROUTER_FUTURE}
    >
      <App />
    </MemoryRouter>
  );
}

describe("App shell", () => {
  test("renders the three page landmarks", () => {
    renderAt();
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  test("primary navigation exposes every destination", () => {
    renderAt();
    const nav = screen.getByRole("navigation", { name: /main/i });
    DESTINATIONS.forEach((label) => {
      expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
    });
  });

  test("the menu toggle starts collapsed", () => {
    renderAt();
    expect(
      screen.getByRole("button", { name: /open menu/i })
    ).toHaveAttribute("aria-expanded", "false");
  });

  test("the skip link points at the main region", () => {
    renderAt();
    const skip = screen.getByRole("link", { name: /skip to main content/i });
    expect(skip).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
  });

  test("footer external links open safely in a new tab", () => {
    renderAt();
    const footer = screen.getByRole("contentinfo");
    const facebook = within(footer).getByRole("link", { name: /facebook/i });
    expect(facebook).toHaveAttribute("target", "_blank");
    expect(facebook).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  test("footer keeps mailto and tel links as plain hrefs", () => {
    renderAt();
    const footer = screen.getByRole("contentinfo");
    expect(
      within(footer).getByRole("link", { name: /info@littlelemon\.com/i })
    ).toHaveAttribute("href", "mailto:info@littlelemon.com");
    expect(
      within(footer).getByRole("link", { name: /456-7890/ })
    ).toHaveAttribute("href", "tel:+11234567890");
  });
});

describe("Routing", () => {
  test("/ renders the homepage", () => {
    renderAt("/");
    expect(
      screen.getByRole("heading", { level: 1, name: "Little Lemon" })
    ).toBeInTheDocument();
    expect(document.title).toMatch(/^Little Lemon \|/);
  });

  test("/reservations renders the booking page", () => {
    renderAt("/reservations");
    expect(
      screen.getByRole("heading", { level: 1, name: /reserve a table/i })
    ).toBeInTheDocument();
    expect(document.title).toBe("Reserve a Table — Little Lemon");
  });

  test("/reservations/confirmed renders the confirmation", () => {
    renderAt("/reservations/confirmed");
    expect(
      screen.getByRole("heading", { level: 1, name: /your table is booked/i })
    ).toBeInTheDocument();
  });

  test("the confirmation summarises a booking passed in location state", () => {
    const booking = {
      date: "2026-12-24",
      time: "19:30",
      guests: 4,
      occasion: "Birthday",
    };
    renderAt("/reservations/confirmed", { booking });
    expect(screen.getByText("2026-12-24")).toBeInTheDocument();
    expect(screen.getByText("19:30")).toBeInTheDocument();
    expect(screen.getByText("Birthday")).toBeInTheDocument();
  });

  test("the confirmation names the guest, the email and the reference", () => {
    const booking = {
      date: "2026-12-24",
      time: "19:30",
      guests: 4,
      occasion: "Birthday",
      name: "Ada Lovelace",
      email: "ada@example.com",
      reference: "LL-K7Q2MX",
    };
    renderAt("/reservations/confirmed", { booking });

    expect(screen.getByText(/thank you, ada lovelace/i)).toBeInTheDocument();
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    expect(screen.getAllByText("LL-K7Q2MX").length).toBeGreaterThan(0);
  });

  test("the confirmation offers a way to change or cancel", () => {
    const booking = {
      date: "2026-12-24",
      time: "19:30",
      guests: 4,
      occasion: "Birthday",
      name: "Ada Lovelace",
      reference: "LL-K7Q2MX",
    };
    renderAt("/reservations/confirmed", { booking });

    const change = screen.getByRole("region", { name: /change or cancel/i });
    expect(within(change).getByRole("link", { name: /456-7890/ })).toHaveAttribute(
      "href",
      "tel:+11234567890"
    );
    const email = within(change).getByRole("link", {
      name: /email us with this booking filled in/i,
    });
    const href = email.getAttribute("href");
    expect(href).toMatch(/^mailto:info@littlelemon\.com\?subject=/);
    expect(decodeURIComponent(href)).toContain("Change or cancel reservation LL-K7Q2MX");
    expect(decodeURIComponent(href)).toContain("Date: 2026-12-24");
  });

  test("the confirmation still renders when opened directly", () => {
    renderAt("/reservations/confirmed");
    expect(screen.queryByRole("definition")).not.toBeInTheDocument();
    // With no booking to describe, it does not claim an email was sent.
    expect(screen.queryByText(/sending the details/i)).not.toBeInTheDocument();
  });

  // Derived from NAV_LINKS: a nav entry with no route fails here, not later.
  test("every navigation destination resolves to a page, not the 404", () => {
    expect(NAV_LINKS.length).toBe(DESTINATIONS.length);
    NAV_LINKS.forEach(({ href }) => {
      const { unmount } = renderAt(href);
      const heading = screen.getByRole("heading", { level: 1 });
      expect(heading).not.toHaveTextContent(/could not find/i);
      unmount();
    });
  });

  test("an unknown path renders the not-found page", () => {
    renderAt("/no-such-page");
    expect(
      screen.getByRole("heading", { level: 1, name: /could not find that page/i })
    ).toBeInTheDocument();
    expect(document.title).toBe("Page not found — Little Lemon");
  });

  test("the navigation marks the page the user is on", () => {
    renderAt("/reservations");
    const nav = screen.getByRole("navigation", { name: /main/i });
    expect(within(nav).getByRole("link", { name: "Reservations" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(within(nav).getByRole("link", { name: "Home" })).not.toHaveAttribute(
      "aria-current"
    );
  });

  test("a sub-page keeps its section marked as current", () => {
    renderAt("/reservations/confirmed");
    const nav = screen.getByRole("navigation", { name: /main/i });
    expect(within(nav).getByRole("link", { name: "Reservations" })).toHaveAttribute(
      "aria-current",
      "page"
    );
  });

  test("clicking a navigation link changes page in place", () => {
    renderAt("/");
    const nav = screen.getByRole("navigation", { name: /main/i });
    userEvent.click(within(nav).getByRole("link", { name: "Reservations" }));

    expect(
      screen.getByRole("heading", { level: 1, name: /reserve a table/i })
    ).toBeInTheDocument();
    // The shell is not re-mounted: this is a client-side navigation.
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  test("the hero call to action goes to the booking page", () => {
    renderAt("/");
    userEvent.click(screen.getByRole("link", { name: /reserve a table/i }));
    expect(
      screen.getByRole("heading", { level: 1, name: /reserve a table/i })
    ).toBeInTheDocument();
  });

  test("a route change resets the viewport and moves focus into the page", () => {
    renderAt("/");
    const nav = screen.getByRole("navigation", { name: /main/i });
    userEvent.click(within(nav).getByRole("link", { name: "Menu" }));

    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(screen.getByRole("main")).toHaveFocus();
  });

  test("the first render does not steal focus or scroll", () => {
    renderAt("/");
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(screen.getByRole("main")).not.toHaveFocus();
  });
});
