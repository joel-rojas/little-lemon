/* global fetchAPI, submitAPI */
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../../app/App";
import BookingForm, { today, validateBooking } from "./BookingForm";
import { initializeTimes, updateTimes } from "./BookingPage";

const TIMES = ["18:00", "19:00", "20:00"];

const ROUTER_FUTURE = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

beforeEach(() => {
  fetchAPI.mockReset().mockReturnValue(TIMES);
  submitAPI.mockReset().mockReturnValue(true);
});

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

const dateField = () => screen.getByLabelText(/choose date/i);
const guestsField = () => screen.getByLabelText(/number of guests/i);
const timeField = () => screen.getByRole("combobox", { name: /choose time/i });
const occasionField = () => screen.getByRole("combobox", { name: /occasion/i });
const submitButton = () =>
  screen.getByRole("button", { name: /make your reservation/i });

function pick(field, option) {
  userEvent.click(field);
  userEvent.click(screen.getByRole("option", { name: option }));
}

function setDate(value) {
  fireEvent.change(dateField(), { target: { value } });
}

function setGuests(value) {
  fireEvent.change(guestsField(), { target: { value } });
  fireEvent.blur(guestsField());
}

const form = () => document.querySelector(".booking-form");

const FUTURE_DATE = "2030-06-15";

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
    expect(dateField()).toHaveAttribute("type", "date");
    expect(timeField()).toBeInTheDocument();
    expect(guestsField()).toHaveAttribute("type", "number");
    expect(occasionField()).toBeInTheDocument();
    expect(submitButton()).toHaveAttribute("type", "submit");
  });

  test("the guest count is bounded", () => {
    renderForm();
    expect(guestsField()).toHaveAttribute("min", "1");
    expect(guestsField()).toHaveAttribute("max", "10");
    expect(guestsField()).toHaveAttribute("step", "1");
    expect(guestsField()).toHaveAttribute("required");
    expect(guestsField()).toHaveValue(1);
  });

  test("the date cannot be set earlier than today", () => {
    renderForm();
    expect(dateField()).toHaveAttribute("min", today());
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
    renderForm({ availableTimes: TIMES });
    userEvent.click(timeField());
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(TIMES);
  });

  test("dispatches the chosen date when the date changes", () => {
    const dispatch = jest.fn();
    renderForm({ availableTimes: TIMES, dispatch });

    setDate(FUTURE_DATE);

    expect(dispatch).toHaveBeenCalledWith({
      type: "dateChanged",
      date: FUTURE_DATE,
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

  test("hands a valid booking to submitForm", () => {
    const submitForm = jest.fn(() => true);
    renderForm({ availableTimes: TIMES, submitForm });

    setDate(FUTURE_DATE);
    pick(timeField(), "20:00");
    setGuests("4");
    pick(occasionField(), "Anniversary");
    userEvent.click(submitButton());

    expect(submitForm).toHaveBeenCalledWith({
      date: FUTURE_DATE,
      time: "20:00",
      guests: 4,
      occasion: "Anniversary",
    });
  });

  test("refuses a booking with no occasion", () => {
    const submitForm = jest.fn();
    renderForm({ availableTimes: TIMES, submitForm });

    setDate(FUTURE_DATE);

    expect(screen.getByText("Choose an occasion.")).toBeInTheDocument();
    expect(submitButton()).toBeDisabled();
    expect(submitForm).not.toHaveBeenCalled();
  });

  test("marks the occasion dropdown and points at its message", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    setDate(FUTURE_DATE);

    expect(occasionField()).toHaveAttribute("aria-invalid", "true");
    expect(occasionField()).toHaveAttribute("aria-describedby", "occasion-error");
    expect(document.getElementById("occasion-error")).toHaveTextContent(
      "Choose an occasion."
    );
  });

  test("clears the occasion message once one is chosen", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    setDate(FUTURE_DATE);
    expect(screen.getByText("Choose an occasion.")).toBeInTheDocument();

    pick(occasionField(), "Birthday");

    expect(screen.queryByText("Choose an occasion.")).not.toBeInTheDocument();
    expect(submitButton()).toBeEnabled();
  });

  test("reports a submission the API rejects", () => {
    renderForm({ availableTimes: TIMES, submitForm: () => false });

    setDate(FUTURE_DATE);
    pick(occasionField(), "Birthday");
    userEvent.click(submitButton());

    expect(screen.getByRole("alert")).toHaveTextContent(
      /could not save your reservation/i
    );
  });
});

describe("BookingForm validation", () => {
  test("keeps submit disabled until every field is valid", () => {
    const submitForm = jest.fn();
    renderForm({ availableTimes: TIMES, submitForm });

    expect(submitButton()).toBeDisabled();
    userEvent.click(submitButton());
    expect(submitForm).not.toHaveBeenCalled();

    setDate(FUTURE_DATE);
    expect(submitButton()).toBeDisabled();

    pick(occasionField(), "Birthday");

    expect(submitButton()).toBeEnabled();
  });

  test("disables submit again when a field is made invalid", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    setDate(FUTURE_DATE);
    pick(occasionField(), "Birthday");
    expect(submitButton()).toBeEnabled();

    setGuests("11");

    expect(submitButton()).toBeDisabled();
  });

  test("shows a field's message once the field is left, without submitting", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    expect(
      screen.queryByText("Choose the date you would like to book.")
    ).not.toBeInTheDocument();

    fireEvent.blur(dateField());

    expect(
      screen.getByText("Choose the date you would like to book.")
    ).toBeInTheDocument();
  });

  test("refuses a date in the past", () => {
    const submitForm = jest.fn();
    renderForm({ availableTimes: TIMES, submitForm });

    setDate("2020-01-01");
    userEvent.click(submitButton());

    expect(submitForm).not.toHaveBeenCalled();
    expect(screen.getByText("Choose today or a later date.")).toBeInTheDocument();
  });

  test("refuses a guest count outside 1 to 10", () => {
    const submitForm = jest.fn();
    renderForm({ availableTimes: TIMES, submitForm });

    setDate(FUTURE_DATE);
    setGuests("11");
    userEvent.click(submitButton());

    expect(submitForm).not.toHaveBeenCalled();
    expect(screen.getByText("Choose between 1 and 10 guests.")).toBeInTheDocument();
  });

  test("refuses a booking with no time available", () => {
    const submitForm = jest.fn();
    renderForm({ availableTimes: [], submitForm });

    setDate(FUTURE_DATE);
    userEvent.click(submitButton());

    expect(submitForm).not.toHaveBeenCalled();
    expect(screen.getByText("Choose a time.")).toBeInTheDocument();
  });

  test("marks the failing field and points at its message", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    fireEvent.blur(dateField());

    expect(dateField()).toHaveAttribute("aria-invalid", "true");
    expect(dateField()).toHaveAttribute("aria-describedby", "res-date-error");
    expect(document.getElementById("res-date-error")).toHaveTextContent(
      "Choose the date you would like to book."
    );
  });

  test("refuses a submit that bypasses the disabled button", () => {
    const submitForm = jest.fn();
    renderForm({ availableTimes: TIMES, submitForm });

    fireEvent.submit(form());

    expect(submitForm).not.toHaveBeenCalled();
    expect(dateField()).toHaveFocus();
  });

  test("clears a message once the field is corrected", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    fireEvent.blur(dateField());
    expect(
      screen.getByText("Choose the date you would like to book.")
    ).toBeInTheDocument();

    setDate(FUTURE_DATE);

    expect(
      screen.queryByText("Choose the date you would like to book.")
    ).not.toBeInTheDocument();
  });
});

describe("validateBooking", () => {
  const valid = {
    date: FUTURE_DATE,
    time: "20:00",
    guests: 4,
    occasion: "Anniversary",
  };

  test("passes a complete booking", () => {
    expect(validateBooking(valid, TIMES)).toEqual({});
  });

  test("rejects a time the date does not offer", () => {
    expect(validateBooking({ ...valid, time: "23:30" }, TIMES)).toHaveProperty(
      "time"
    );
  });

  test("rejects a fractional guest count", () => {
    expect(validateBooking({ ...valid, guests: "2.5" }, TIMES)).toHaveProperty(
      "guests"
    );
  });

  test("accepts today", () => {
    expect(validateBooking({ ...valid, date: today() }, TIMES)).toEqual({});
  });

  test("rejects a booking with no occasion", () => {
    expect(validateBooking({ ...valid, occasion: "" }, TIMES)).toHaveProperty(
      "occasion"
    );
  });
});

describe("BookingForm persistence", () => {
  const STORED = {
    date: "2030-06-15",
    time: "19:00",
    guests: 3,
    occasion: "Birthday",
  };

  function store(booking) {
    sessionStorage.setItem("littleLemon.booking", JSON.stringify(booking));
  }

  test("restores the fields from the previous visit", () => {
    store(STORED);
    renderForm({ availableTimes: TIMES });

    expect(dateField()).toHaveValue("2030-06-15");
    expect(timeField()).toHaveTextContent("19:00");
    expect(guestsField()).toHaveValue(3);
    expect(occasionField()).toHaveTextContent("Birthday");
  });

  test("keeps a restored time that the list still offers", () => {
    store({ ...STORED, time: "20:00" });
    renderForm({ availableTimes: TIMES });
    expect(timeField()).toHaveTextContent("20:00");
  });

  test("persists each field as it is filled in", () => {
    renderForm({ availableTimes: TIMES });

    setDate(FUTURE_DATE);
    pick(timeField(), "20:00");
    setGuests("4");
    pick(occasionField(), "Anniversary");

    expect(JSON.parse(sessionStorage.getItem("littleLemon.booking"))).toEqual({
      date: FUTURE_DATE,
      time: "20:00",
      guests: "4",
      occasion: "Anniversary",
    });
  });

  test("starts empty when nothing was stored", () => {
    renderForm({ availableTimes: TIMES });
    expect(dateField()).toHaveValue("");
    expect(occasionField()).toHaveTextContent("Select occasion");
  });
});

describe("initializeTimes", () => {
  test("asks the API for today's times", () => {
    const times = initializeTimes();
    expect(fetchAPI).toHaveBeenCalledTimes(1);
    expect(fetchAPI.mock.calls[0][0]).toBeInstanceOf(Date);
    expect(times).toEqual(TIMES);
    expect(times.length).toBeGreaterThan(0);
  });

  test("asks the API for the stored date when one was persisted", () => {
    sessionStorage.setItem(
      "littleLemon.booking",
      JSON.stringify({ date: "2030-06-15" })
    );

    initializeTimes();

    expect(fetchAPI.mock.calls[0][0].toISOString()).toContain("2030-06-15");
  });
});

describe("updateTimes", () => {
  test("asks the API for the times on the date it is given", () => {
    fetchAPI.mockReturnValue(["21:00"]);

    const times = updateTimes(TIMES, {
      type: "dateChanged",
      date: "2026-12-24",
    });

    expect(fetchAPI).toHaveBeenCalledTimes(1);
    expect(fetchAPI.mock.calls[0][0].toISOString()).toContain("2026-12-24");
    expect(times).toEqual(["21:00"]);
  });

  test("returns no times when the date is cleared", () => {
    expect(updateTimes(TIMES, { type: "dateChanged", date: "" })).toEqual([]);
    expect(fetchAPI).not.toHaveBeenCalled();
  });

  test("returns the state untouched for an unknown action", () => {
    expect(updateTimes(TIMES, { type: "somethingElse" })).toBe(TIMES);
  });
});

describe("the booking page", () => {
  test("feeds the form the times the API returned", () => {
    renderBookingPage();
    userEvent.click(timeField());
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(TIMES);
  });

  test("asks the API again when the date changes", () => {
    renderBookingPage();
    fetchAPI.mockClear().mockReturnValue(["21:00", "21:30"]);

    setDate(FUTURE_DATE);

    expect(fetchAPI).toHaveBeenCalledTimes(1);
    userEvent.click(timeField());
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["21:00", "21:30"]);
  });

  test("submits the reservation and shows the confirmation", () => {
    renderBookingPage();

    setDate(FUTURE_DATE);
    pick(timeField(), "20:00");
    setGuests("4");
    pick(occasionField(), "Anniversary");
    userEvent.click(submitButton());

    expect(submitAPI).toHaveBeenCalledWith({
      date: FUTURE_DATE,
      time: "20:00",
      guests: 4,
      occasion: "Anniversary",
    });
    expect(
      screen.getByRole("heading", { level: 1, name: /your table is booked/i })
    ).toBeInTheDocument();
    expect(screen.getByText(FUTURE_DATE)).toBeInTheDocument();
    expect(screen.getByText("20:00")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Anniversary")).toBeInTheDocument();
  });

  test("clears the stored booking once the reservation is made", () => {
    renderBookingPage();

    setDate(FUTURE_DATE);
    pick(occasionField(), "Birthday");
    expect(sessionStorage.getItem("littleLemon.booking")).not.toBeNull();

    userEvent.click(submitButton());

    expect(sessionStorage.getItem("littleLemon.booking")).toBeNull();
  });

  test("restores an in-progress booking after a reload", () => {
    const { unmount } = renderBookingPage();
    setDate(FUTURE_DATE);
    setGuests("6");
    unmount();

    renderBookingPage();

    expect(dateField()).toHaveValue(FUTURE_DATE);
    expect(guestsField()).toHaveValue(6);
  });

  test("stays put when the API rejects the booking", () => {
    submitAPI.mockReturnValue(false);
    renderBookingPage();

    setDate(FUTURE_DATE);
    pick(occasionField(), "Birthday");
    userEvent.click(submitButton());

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: /reserve a table/i })
    ).toBeInTheDocument();
  });
});
