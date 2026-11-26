import { render, screen, within } from "@testing-library/react";
import App from "./App";

const DESTINATIONS = [
  "Home",
  "About",
  "Menu",
  "Reservations",
  "Order Online",
  "Login",
];

describe("App shell", () => {
  test("renders the three page landmarks", () => {
    render(<App />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  test("primary navigation exposes every destination", () => {
    render(<App />);
    const nav = screen.getByRole("navigation", { name: /main/i });
    DESTINATIONS.forEach((label) => {
      expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
    });
  });

  test("the menu toggle starts collapsed", () => {
    render(<App />);
    expect(
      screen.getByRole("button", { name: /open menu/i })
    ).toHaveAttribute("aria-expanded", "false");
  });

  test("the skip link points at the main region", () => {
    render(<App />);
    const skip = screen.getByRole("link", { name: /skip to main content/i });
    expect(skip).toHaveAttribute("href", "#main-content");
    expect(screen.getByRole("main")).toHaveAttribute("id", "main-content");
  });

  test("footer external links open safely in a new tab", () => {
    render(<App />);
    const footer = screen.getByRole("contentinfo");
    const facebook = within(footer).getByRole("link", { name: /facebook/i });
    expect(facebook).toHaveAttribute("target", "_blank");
    expect(facebook).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });
});
