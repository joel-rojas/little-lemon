import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../../app/App";
import BookingForm from "./BookingForm";
import { initializeTimes, updateTimes } from "./BookingPage";

const ROUTER_FUTURE = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

function renderForm(props = {}) {
  return render(
    <MemoryRouter future={ROUTER_FUTURE}>
      <BookingForm {...props} />
    </MemoryRouter>
  );
}

function renderBookingPage() {
  return render(
    <MemoryRouter initialEntries={["/reservations"]} future={ROUTER_FUTURE}>
      <App />
    </MemoryRouter>
  );
}

const timeField = () => screen.getByRole("combobox", { name: /choose time/i });
const occasionField = () => screen.getByRole("combobox", { name: /occasion/i });

function pick(field, option) {
  userEvent.click(field);
  userEvent.click(screen.getByRole("option", { name: option }));
}

describe("BookingForm", () => {
  test("renders the static text of the form", () => {
    renderForm();
    expect(screen.getByText("Choose date")).toBeInTheDocument();
    expect(screen.getByText("Choose time")).toBeInTheDocument();
    expect(screen.getByText("Number of guests")).toBeInTheDocument();
    expect(screen.getByText("Occasion")).toBeInTheDocument();
    expect(screen.getByText("Make Your reservation")).toBeInTheDocument();
  });

  test("renders every reservation field", () => {
    renderForm();
    expect(screen.getByLabelText(/choose date/i)).toHaveAttribute("type", "date");
    expect(timeField()).toBeInTheDocument();
    expect(screen.getByLabelText(/number of guests/i)).toHaveAttribute("type", "number");
    expect(occasionField()).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /make your reservation/i })
    ).toHaveAttribute("type", "submit");
  });

  test("the guest count is bounded", () => {
    renderForm();
    const guests = screen.getByLabelText(/number of guests/i);
    expect(guests).toHaveAttribute("min", "1");
    expect(guests).toHaveAttribute("max", "10");
    expect(guests).toHaveValue(1);
  });

  test("the occasion dropdown offers every occasion", () => {
    renderForm();
    userEvent.click(occasionField());
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual([
      "Birthday",
      "Anniversary",
      "Engagement",
      "Graduation",
      "Date night",
      "Business meal",
      "Family gathering",
      "Other",
    ]);
  });

  test("lists the times it is handed", () => {
    renderForm({ availableTimes: ["18:00", "19:30"] });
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
    const { rerender } = renderForm({ availableTimes: ["18:00", "19:00"] });
    pick(timeField(), "19:00");
    expect(timeField()).toHaveTextContent("19:00");

    rerender(
      <MemoryRouter future={ROUTER_FUTURE}>
        <BookingForm availableTimes={["20:00", "21:00"]} />
      </MemoryRouter>
    );

    expect(timeField()).toHaveTextContent("20:00");
  });
});

describe("initializeTimes", () => {
  test("returns the restaurant's opening hours", () => {
    expect(initializeTimes()).toEqual([
      "17:00",
      "18:00",
      "19:00",
      "20:00",
      "21:00",
      "22:00",
    ]);
  });

  test("returns a non-empty array", () => {
    const times = initializeTimes();
    expect(Array.isArray(times)).toBe(true);
    expect(times.length).toBeGreaterThan(0);
  });
});

describe("updateTimes", () => {
  test("returns the same value it is given in the state", () => {
    const initial = initializeTimes();
    expect(
      updateTimes(initial, { type: "dateChanged", date: "2026-12-24" })
    ).toEqual(initial);
  });

  test("returns the state untouched for an unknown action", () => {
    const initial = initializeTimes();
    expect(updateTimes(initial, { type: "somethingElse" })).toBe(initial);
  });
});

describe("the booking page", () => {
  test("feeds the form the times the reducer initialized", () => {
    renderBookingPage();
    userEvent.click(timeField());
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(initializeTimes());
  });

  test("each field holds what the user enters", () => {
    renderBookingPage();
    fireEvent.change(screen.getByLabelText(/choose date/i), {
      target: { value: "2026-12-24" },
    });
    pick(timeField(), "20:00");
    fireEvent.change(screen.getByLabelText(/number of guests/i), {
      target: { value: "4" },
    });
    pick(occasionField(), "Anniversary");

    expect(screen.getByLabelText(/choose date/i)).toHaveValue("2026-12-24");
    expect(timeField()).toHaveTextContent("20:00");
    expect(screen.getByLabelText(/number of guests/i)).toHaveValue(4);
    expect(occasionField()).toHaveTextContent("Anniversary");
  });

  test("submitting carries the reservation to the confirmation page", () => {
    renderBookingPage();
    fireEvent.change(screen.getByLabelText(/choose date/i), {
      target: { value: "2026-12-24" },
    });
    pick(timeField(), "20:00");
    fireEvent.change(screen.getByLabelText(/number of guests/i), {
      target: { value: "4" },
    });
    pick(occasionField(), "Anniversary");

    userEvent.click(screen.getByRole("button", { name: /make your reservation/i }));

    expect(
      screen.getByRole("heading", { level: 1, name: /your table is booked/i })
    ).toBeInTheDocument();
    expect(screen.getByText("2026-12-24")).toBeInTheDocument();
    expect(screen.getByText("20:00")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Anniversary")).toBeInTheDocument();
  });
});
