import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import Dropdown from "./dropdown";

const OPTIONS = ["Birthday", "Engagement", "Anniversary"];

function Harness({ initial = "", ...props }) {
  const [value, setValue] = useState(initial);
  return (
    <Dropdown
      label="Select Occasion"
      placeholder="Occasion"
      options={OPTIONS}
      value={value}
      onChange={setValue}
      {...props}
    />
  );
}

const trigger = () => screen.getByRole("combobox", { name: /select occasion/i });

describe("Dropdown", () => {
  test("starts closed, showing the placeholder", () => {
    render(<Harness />);
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveTextContent("Occasion");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  test("a click opens the list and exposes every option", () => {
    render(<Harness />);
    userEvent.click(trigger());
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(OPTIONS);
  });

  test("the trigger owns the list it controls", () => {
    render(<Harness />);
    userEvent.click(trigger());
    expect(trigger()).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    expect(trigger()).toHaveAttribute("aria-haspopup", "listbox");
  });

  test("choosing an option selects it and closes the list", () => {
    render(<Harness />);
    userEvent.click(trigger());
    userEvent.click(screen.getByRole("option", { name: "Engagement" }));
    expect(trigger()).toHaveTextContent("Engagement");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  test("the selected option is marked for assistive technology", () => {
    render(<Harness initial="Anniversary" />);
    userEvent.click(trigger());
    expect(screen.getByRole("option", { name: "Anniversary" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getByRole("option", { name: "Birthday" })).toHaveAttribute(
      "aria-selected",
      "false"
    );
  });

  test("the arrow keys open the list and move through it", () => {
    render(<Harness />);
    trigger().focus();
    userEvent.type(trigger(), "{arrowdown}", { skipClick: true });
    expect(screen.getByRole("option", { name: "Birthday" })).toHaveFocus();

    userEvent.type(screen.getByRole("option", { name: "Birthday" }), "{arrowdown}", {
      skipClick: true,
    });
    expect(screen.getByRole("option", { name: "Engagement" })).toHaveFocus();
  });

  test("the list wraps at both ends", () => {
    render(<Harness />);
    trigger().focus();
    userEvent.type(trigger(), "{arrowup}", { skipClick: true });
    expect(screen.getByRole("option", { name: "Anniversary" })).toHaveFocus();

    userEvent.type(screen.getByRole("option", { name: "Anniversary" }), "{arrowdown}", {
      skipClick: true,
    });
    expect(screen.getByRole("option", { name: "Birthday" })).toHaveFocus();
  });

  test("Enter selects the focused option", () => {
    render(<Harness />);
    trigger().focus();
    userEvent.type(trigger(), "{arrowdown}", { skipClick: true });
    userEvent.type(screen.getByRole("option", { name: "Birthday" }), "{enter}", {
      skipClick: true,
    });
    expect(trigger()).toHaveTextContent("Birthday");
  });

  test("Escape closes the list and hands focus back", () => {
    render(<Harness />);
    userEvent.click(trigger());
    userEvent.type(screen.getByRole("option", { name: "Birthday" }), "{esc}", {
      skipClick: true,
    });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  test("a click outside closes the list", () => {
    render(
      <div>
        <Harness />
        <button type="button">elsewhere</button>
      </div>
    );
    userEvent.click(trigger());
    userEvent.click(screen.getByRole("button", { name: "elsewhere" }));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  test("a name renders a hidden input so the value posts with a form", () => {
    const { container } = render(<Harness initial="Birthday" name="occasion" />);
    const hidden = container.querySelector('input[type="hidden"]');
    expect(hidden).toHaveAttribute("name", "occasion");
    expect(hidden).toHaveValue("Birthday");
  });

  test("the icon sits before the value by default", () => {
    const { container } = render(
      <Harness icon={<svg data-testid="icon" />} />
    );
    const icon = container.querySelector(".dropdown__icon");
    expect(icon).toHaveClass("dropdown__icon--start");
    expect(
      icon.compareDocumentPosition(container.querySelector(".dropdown__value"))
        & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  test("iconPosition right puts the icon after the value, beside the chevron", () => {
    const { container } = render(
      <Harness icon={<svg data-testid="icon" />} iconPosition="right" />
    );
    const icon = container.querySelector(".dropdown__icon");
    expect(icon).not.toHaveClass("dropdown__icon--start");
    expect(container.querySelector(".dropdown__end")).toContainElement(icon);
    expect(
      container.querySelector(".dropdown__value").compareDocumentPosition(icon)
        & Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  test("the icon stays visible once a value is selected", () => {
    const { container } = render(
      <Harness initial="Birthday" icon={<svg data-testid="icon" />} />
    );
    expect(container.querySelector(".dropdown__icon")).toBeInTheDocument();
  });

  test("no icon renders no icon slot", () => {
    const { container } = render(<Harness />);
    expect(container.querySelector(".dropdown__icon")).not.toBeInTheDocument();
  });

  test("a disabled dropdown cannot be opened", () => {
    render(<Harness disabled />);
    expect(trigger()).toBeDisabled();
    userEvent.click(trigger());
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  test("clicking the label focuses the trigger", () => {
    const { container } = render(<Harness />);
    userEvent.click(container.querySelector(".dropdown__label"));
    expect(trigger()).toHaveFocus();
  });

  test("the label names the trigger", () => {
    render(<Harness />);
    expect(
      screen.getByRole("combobox", { name: /select occasion/i })
    ).toBeInTheDocument();
  });
});
