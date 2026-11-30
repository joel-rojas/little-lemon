import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import BookingForm from "./BookingForm";

const ROUTER_FUTURE = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

function renderForm(props) {
  return render(
    <MemoryRouter future={ROUTER_FUTURE}>
      <BookingForm {...props} />
    </MemoryRouter>
  );
}

const timeField = () => screen.getByRole("combobox", { name: /choose time/i });

describe("BookingForm props", () => {
  test("lists the times it is handed", () => {
    renderForm({ availableTimes: ["18:00", "19:30"], dispatch: jest.fn() });
    userEvent.click(timeField());
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["18:00", "19:30"]);
  });

  test("dispatches the chosen date when the date changes", () => {
    const dispatch = jest.fn();
    renderForm({ availableTimes: ["18:00"], dispatch });

    fireEvent.change(screen.getByLabelText(/choose date/i), {
      target: { value: "2026-12-24" },
    });

    expect(dispatch).toHaveBeenCalledWith({
      type: "dateChanged",
      date: "2026-12-24",
    });
  });

  test("drops a selected time that the new list no longer offers", () => {
    const { rerender } = renderForm({
      availableTimes: ["18:00", "19:00"],
      dispatch: jest.fn(),
    });
    userEvent.click(timeField());
    userEvent.click(screen.getByRole("option", { name: "19:00" }));
    expect(timeField()).toHaveTextContent("19:00");

    rerender(
      <MemoryRouter future={ROUTER_FUTURE}>
        <BookingForm availableTimes={["20:00", "21:00"]} dispatch={jest.fn()} />
      </MemoryRouter>
    );

    expect(timeField()).toHaveTextContent("20:00");
  });
});
