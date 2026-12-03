import { render, screen, act } from "@testing-library/react";
import Testimonials from "./Testimonials";

function setListWidths({ scrollWidth, clientWidth }) {
  const list = screen.getByRole("list");
  Object.defineProperty(list, "scrollWidth", { value: scrollWidth, configurable: true });
  Object.defineProperty(list, "clientWidth", { value: clientWidth, configurable: true });
  return list;
}

describe("Testimonials", () => {
  test("renders every testimonial as a list item", () => {
    render(<Testimonials />);
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(0);
  });

  test("the list is not a tab stop when it fits", () => {
    render(<Testimonials />);
    expect(screen.getByRole("list")).not.toHaveAttribute("tabindex");
  });

  test("the scrolling list becomes reachable by keyboard", () => {
    render(<Testimonials />);
    setListWidths({ scrollWidth: 860, clientWidth: 288 });

    act(() => {
      window.dispatchEvent(new Event("resize"));
    });

    expect(screen.getByRole("list")).toHaveAttribute("tabindex", "0");
  });

  test("it stops being a tab stop once it fits again", () => {
    render(<Testimonials />);
    setListWidths({ scrollWidth: 860, clientWidth: 288 });
    act(() => { window.dispatchEvent(new Event("resize")); });
    expect(screen.getByRole("list")).toHaveAttribute("tabindex", "0");

    setListWidths({ scrollWidth: 860, clientWidth: 860 });
    act(() => { window.dispatchEvent(new Event("resize")); });
    expect(screen.getByRole("list")).not.toHaveAttribute("tabindex");
  });
});
