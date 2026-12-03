/* global fetchAPI, submitAPI */
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../../app/App";
import BookingForm, { stillNeeded, today, validateBooking } from "./BookingForm";
import { createReference } from "./bookingReference";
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
const nameField = () => screen.getByLabelText(/name for the booking/i);
const emailField = () => screen.getByLabelText(/email for your confirmation/i);

function pick(field, option) {
  userEvent.click(field);
  userEvent.click(screen.getByRole("option", { name: option }));
}

function setDate(value) {
  fireEvent.change(dateField(), { target: { value } });
}

function fillDetails(name = "Ada Lovelace", email = "ada@example.com") {
  fireEvent.change(nameField(), { target: { value: name } });
  fireEvent.change(emailField(), { target: { value: email } });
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
    expect(screen.getByText("Name for the booking")).toBeInTheDocument();
    expect(screen.getByText("Email for your confirmation")).toBeInTheDocument();
    expect(screen.getByText("Make your reservation")).toBeInTheDocument();
  });

  test("renders every reservation field", () => {
    renderForm();
    expect(dateField()).toHaveAttribute("type", "date");
    expect(timeField()).toBeInTheDocument();
    expect(guestsField()).toHaveAttribute("type", "number");
    expect(occasionField()).toBeInTheDocument();
    expect(nameField()).toHaveAttribute("autocomplete", "name");
    expect(emailField()).toHaveAttribute("type", "email");
    expect(emailField()).toHaveAttribute("autocomplete", "email");
    expect(submitButton()).toHaveAttribute("type", "submit");
  });

  test("does not choose a time for the guest", () => {
    renderForm({ availableTimes: TIMES });
    expect(timeField()).toHaveTextContent("Select time");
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

  test("clears a chosen time the new date does not offer, and says so", () => {
    const { rerender } = renderForm({ availableTimes: ["18:00", "19:00"] });
    pick(timeField(), "19:00");
    expect(timeField()).toHaveTextContent("19:00");

    rerender(
      <MemoryRouter future={ROUTER_FUTURE}>
        <BookingForm availableTimes={["20:00", "21:00"]} />
      </MemoryRouter>
    );

    // Not swapped for a time the guest never picked.
    expect(timeField()).toHaveTextContent("Select time");
    expect(screen.getByRole("status")).toHaveTextContent(
      "19:00 is not available on the date you chose, so please choose another time. 2 times available on the date you chose."
    );
    expect(timeField()).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining("res-time-notice")
    );
  });

  test("keeps a chosen time the new date still offers, and counts the times", () => {
    const { rerender } = renderForm({ availableTimes: ["18:00", "19:00"] });
    pick(timeField(), "19:00");

    rerender(
      <MemoryRouter future={ROUTER_FUTURE}>
        <BookingForm availableTimes={["19:00", "21:00", "22:00"]} />
      </MemoryRouter>
    );

    expect(timeField()).toHaveTextContent("19:00");
    expect(screen.getByRole("status")).toHaveTextContent(
      "3 times available on the date you chose."
    );
  });

  test("hands a valid booking to submitForm", () => {
    const submitForm = jest.fn(() => true);
    renderForm({ availableTimes: TIMES, submitForm });

    setDate(FUTURE_DATE);
    pick(timeField(), "20:00");
    setGuests("4");
    pick(occasionField(), "Anniversary");
    fillDetails("  Ada Lovelace ", " ada@example.com ");
    userEvent.click(submitButton());

    expect(submitForm).toHaveBeenCalledWith({
      date: FUTURE_DATE,
      time: "20:00",
      guests: 4,
      occasion: "Anniversary",
      name: "Ada Lovelace",
      email: "ada@example.com",
    });
  });

  test("refuses a booking with no occasion and says it is still needed", () => {
    const submitForm = jest.fn();
    renderForm({ availableTimes: TIMES, submitForm });

    setDate(FUTURE_DATE);
    pick(timeField(), "19:00");
    fillDetails();

    expect(submitButton()).toBeDisabled();
    expect(submitButton()).toHaveAccessibleDescription(
      "To make your reservation, we still need an occasion."
    );
    expect(submitForm).not.toHaveBeenCalled();
  });

  test("does not flag a field the guest has not reached yet", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    setDate(FUTURE_DATE);

    expect(screen.queryByText("Choose an occasion.")).not.toBeInTheDocument();
    expect(occasionField()).not.toHaveAttribute("aria-invalid");
  });

  test("marks the occasion dropdown and points at its message", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    setDate(FUTURE_DATE);
    fireEvent.submit(form());

    expect(occasionField()).toHaveAttribute("aria-invalid", "true");
    expect(occasionField()).toHaveAttribute("aria-describedby", "occasion-error");
    expect(document.getElementById("occasion-error")).toHaveTextContent(
      "Choose an occasion."
    );
  });

  test("clears the occasion message once one is chosen", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    setDate(FUTURE_DATE);
    pick(timeField(), "19:00");
    fillDetails();
    fireEvent.submit(form());
    expect(screen.getByText("Choose an occasion.")).toBeInTheDocument();

    pick(occasionField(), "Birthday");

    expect(screen.queryByText("Choose an occasion.")).not.toBeInTheDocument();
    expect(submitButton()).toBeEnabled();
  });

  test("reports a submission the API rejects", () => {
    renderForm({ availableTimes: TIMES, submitForm: () => false });

    setDate(FUTURE_DATE);
    pick(timeField(), "19:00");
    pick(occasionField(), "Birthday");
    fillDetails();
    userEvent.click(submitButton());

    expect(screen.getByRole("alert")).toHaveTextContent(
      /could not save your reservation/i
    );
  });
});

describe("HTML5 validation attributes", () => {
  test("the date field constrains itself to today or later", () => {
    renderForm();
    const date = dateField();

    expect(date).toHaveAttribute("type", "date");
    expect(date).toHaveAttribute("id", "res-date");
    expect(date).toHaveAttribute("name", "res-date");
    expect(date).toBeRequired();
    expect(date).toHaveAttribute("min", today());
    expect(date).not.toHaveAttribute("max");
  });

  test("the guest field constrains itself to 1 to 10 whole people", () => {
    renderForm();
    const guests = guestsField();

    expect(guests).toHaveAttribute("type", "number");
    expect(guests).toHaveAttribute("id", "guests");
    expect(guests).toHaveAttribute("name", "guests");
    expect(guests).toBeRequired();
    expect(guests).toHaveAttribute("min", "1");
    expect(guests).toHaveAttribute("max", "10");
    expect(guests).toHaveAttribute("step", "1");
    expect(guests).toHaveAttribute("inputMode", "numeric");
  });

  test("the time field carries the combobox attributes and posts its value", () => {
    renderForm({ availableTimes: TIMES });
    const time = timeField();

    expect(time).toHaveAttribute("id", "res-time");
    expect(time).toHaveAttribute("aria-haspopup", "listbox");
    expect(time).toHaveAttribute("aria-expanded", "false");
    expect(time).toHaveAttribute("aria-controls", "res-time-list");
    expect(document.querySelector('input[type="hidden"][name="res-time"]'))
      .toHaveValue("");

    pick(time, TIMES[1]);

    expect(document.querySelector('input[type="hidden"][name="res-time"]'))
      .toHaveValue(TIMES[1]);
  });

  test("the occasion field carries the combobox attributes and posts its value", () => {
    renderForm({ availableTimes: TIMES });
    const occasion = occasionField();

    expect(occasion).toHaveAttribute("id", "occasion");
    expect(occasion).toHaveAttribute("aria-haspopup", "listbox");
    expect(occasion).toHaveAttribute("aria-expanded", "false");
    expect(occasion).toHaveAttribute("aria-controls", "occasion-list");

    pick(occasion, "Birthday");

    expect(document.querySelector('input[type="hidden"][name="occasion"]'))
      .toHaveValue("Birthday");
  });

  test("the form opts out of native bubbles so its own messages are used", () => {
    renderForm();
    expect(form()).toHaveAttribute("noValidate");
  });

  test("the submit button is a submit button", () => {
    renderForm();
    expect(submitButton()).toHaveAttribute("type", "submit");
  });

  test("the submit button carries an aria-label that matches its text", () => {
    renderForm();
    // The brief asks for an aria-label; it repeats the visible text so the
    // accessible name is the one sighted users see (WCAG 2.5.3).
    expect(submitButton()).toHaveAttribute("aria-label", "Make your reservation");
    expect(submitButton()).toHaveTextContent("Make your reservation");
  });

  test("the name and email fields are required", () => {
    renderForm();
    expect(nameField()).toBeRequired();
    expect(emailField()).toBeRequired();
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
    pick(timeField(), "19:00");
    pick(occasionField(), "Birthday");
    expect(submitButton()).toBeDisabled();

    fillDetails();

    expect(submitButton()).toBeEnabled();
  });

  test("says what is still needed while the button is disabled", () => {
    renderForm({ availableTimes: TIMES });

    expect(submitButton()).toBeDisabled();
    expect(submitButton()).toHaveAttribute("aria-describedby", "booking-form-missing");
    expect(document.getElementById("booking-form-missing")).toHaveTextContent(
      "To make your reservation, we still need a date, a time, an occasion, your name and your email."
    );

    setDate(FUTURE_DATE);
    pick(timeField(), "19:00");
    pick(occasionField(), "Birthday");
    fillDetails("Ada", "not-an-email");

    expect(document.getElementById("booking-form-missing")).toHaveTextContent(
      "To make your reservation, we still need a valid email."
    );

    fillDetails();

    expect(document.getElementById("booking-form-missing")).not.toBeInTheDocument();
    expect(submitButton()).not.toHaveAttribute("aria-describedby");
  });

  test("disables submit again when a field is made invalid", () => {
    renderForm({ availableTimes: TIMES, submitForm: jest.fn() });

    setDate(FUTURE_DATE);
    pick(timeField(), "19:00");
    pick(occasionField(), "Birthday");
    fillDetails();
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
    expect(
      screen.getByText(
        "We take online bookings for up to 10 guests. For a larger group, please call us on +1 (123) 456-7890."
      )
    ).toBeInTheDocument();
  });

  test("points a larger group to the phone from the guest field", () => {
    renderForm({ availableTimes: TIMES });

    expect(guestsField()).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining("guests-hint")
    );
    const hint = document.getElementById("guests-hint");
    expect(hint).toHaveTextContent("Up to 10 guests online.");
    expect(within(hint).getByRole("link", { name: /456-7890/ })).toHaveAttribute(
      "href",
      "tel:+11234567890"
    );
  });

  test("refuses a booking with no time available", () => {
    const submitForm = jest.fn();
    renderForm({ availableTimes: [], submitForm });

    setDate(FUTURE_DATE);
    fireEvent.submit(form());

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
    name: "Ada Lovelace",
    email: "ada@example.com",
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

  describe("the date rule", () => {
    test("rejects an empty date", () => {
      expect(validateBooking({ ...valid, date: "" }, TIMES).date).toBe(
        "Choose the date you would like to book."
      );
    });

    test("rejects yesterday", () => {
      expect(validateBooking({ ...valid, date: "2020-01-01" }, TIMES).date).toBe(
        "Choose today or a later date."
      );
    });

    test("accepts a date in the future", () => {
      expect(validateBooking(valid, TIMES).date).toBeUndefined();
    });
  });

  describe("the time rule", () => {
    test("rejects an empty time", () => {
      expect(validateBooking({ ...valid, time: "" }, TIMES).time).toBe(
        "Choose a time."
      );
    });

    test("rejects a time the date does not offer", () => {
      expect(validateBooking({ ...valid, time: "23:30" }, TIMES).time).toBe(
        "That time is not available on the date you chose."
      );
    });

    test("rejects every time when the date offers none", () => {
      expect(validateBooking(valid, []).time).toBeDefined();
    });

    test("accepts a time the date offers", () => {
      expect(validateBooking(valid, TIMES).time).toBeUndefined();
    });
  });

  describe("the guest rule", () => {
    test.each([
      ["empty", ""],
      ["zero", 0],
      ["below the minimum", -1],
      ["above the maximum", 11],
      ["fractional", "2.5"],
      ["not a number", "four"],
    ])("rejects a guest count that is %s", (_label, guests) => {
      expect(validateBooking({ ...valid, guests }, TIMES)).toHaveProperty(
        "guests"
      );
    });

    test.each([[1], [4], [10], ["7"]])("accepts %s guests", (guests) => {
      expect(validateBooking({ ...valid, guests }, TIMES).guests).toBeUndefined();
    });
  });

  describe("the occasion rule", () => {
    test("rejects an empty occasion", () => {
      expect(validateBooking({ ...valid, occasion: "" }, TIMES).occasion).toBe(
        "Choose an occasion."
      );
    });

    test("accepts any occasion the dropdown offers", () => {
      expect(
        validateBooking({ ...valid, occasion: "Graduation" }, TIMES).occasion
      ).toBeUndefined();
    });
  });

  test("reports every problem at once, not just the first", () => {
    const errors = validateBooking(
      { date: "", time: "", guests: 99, occasion: "", name: "", email: "" },
      TIMES
    );
    expect(Object.keys(errors).sort()).toEqual([
      "date",
      "email",
      "guests",
      "name",
      "occasion",
      "time",
    ]);
  });

  describe("the name rule", () => {
    test.each([[""], ["   "], [undefined]])("rejects a name of %p", (name) => {
      expect(validateBooking({ ...valid, name }, TIMES).name).toBe(
        "Tell us the name for the booking."
      );
    });
  });

  describe("the email rule", () => {
    test("rejects an empty email", () => {
      expect(validateBooking({ ...valid, email: "" }, TIMES).email).toBe(
        "Tell us where to send your confirmation."
      );
    });

    test.each([["ada"], ["ada@"], ["ada@example"], ["ada @example.com"]])(
      "rejects %p",
      (email) => {
        expect(validateBooking({ ...valid, email }, TIMES).email).toBe(
          "Enter an email address like name@example.com."
        );
      }
    );

    test("accepts an address with spaces around it", () => {
      expect(
        validateBooking({ ...valid, email: " ada@example.com " }, TIMES).email
      ).toBeUndefined();
    });
  });

  describe("the guest messages", () => {
    test("send a group over 10 to the phone", () => {
      expect(validateBooking({ ...valid, guests: 12 }, TIMES).guests).toBe(
        "We take online bookings for up to 10 guests. For a larger group, please call us on +1 (123) 456-7890."
      );
    });

    test("ask for a whole number from 1 for anything else", () => {
      expect(validateBooking({ ...valid, guests: 0 }, TIMES).guests).toBe(
        "Choose between 1 and 10 guests."
      );
    });
  });
});

describe("stillNeeded", () => {
  test("is empty when nothing is missing", () => {
    expect(stillNeeded({}, {})).toBe("");
  });

  test("names one missing item on its own", () => {
    expect(stillNeeded({ occasion: "x" }, { occasion: "" })).toBe(
      "To make your reservation, we still need an occasion."
    );
  });

  test("asks for a fix, not a value, when a field is filled in but wrong", () => {
    expect(
      stillNeeded({ guests: "x", email: "x" }, { guests: 14, email: "ada@" })
    ).toBe(
      "To make your reservation, we still need a guest count from 1 to 10 and a valid email."
    );
  });
});

describe("BookingForm persistence", () => {
  const STORED = {
    date: "2030-06-15",
    time: "19:00",
    guests: 3,
    occasion: "Birthday",
    name: "Ada Lovelace",
    email: "ada@example.com",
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
    expect(nameField()).toHaveValue("Ada Lovelace");
    expect(emailField()).toHaveValue("ada@example.com");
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
      name: "",
      email: "",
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

  test("states the booking rules before the form", () => {
    renderBookingPage();
    const facts = screen.getByRole("list", { name: /good to know/i });
    expect(facts).toHaveTextContent("Online bookings are for 1 to 10 guests.");
    expect(facts).toHaveTextContent("depend on the date you choose");
    expect(facts).toHaveTextContent("at least two hours ahead");
  });

  test("answers common booking questions", () => {
    renderBookingPage();
    const help = screen.getByRole("region", { name: /booking questions/i });
    expect(within(help).getByText("How do I change or cancel my reservation?"))
      .toBeInTheDocument();
    expect(within(help).getByText("Can I book for more than 10 people?"))
      .toBeInTheDocument();
    expect(within(help).getAllByRole("link", { name: /456-7890/ })[0])
      .toHaveAttribute("href", "tel:+11234567890");
  });

  test("submits the reservation and shows the confirmation", () => {
    renderBookingPage();

    setDate(FUTURE_DATE);
    pick(timeField(), "20:00");
    setGuests("4");
    pick(occasionField(), "Anniversary");
    fillDetails();
    userEvent.click(submitButton());

    expect(submitAPI).toHaveBeenCalledWith({
      date: FUTURE_DATE,
      time: "20:00",
      guests: 4,
      occasion: "Anniversary",
      name: "Ada Lovelace",
      email: "ada@example.com",
    });
    expect(
      screen.getByRole("heading", { level: 1, name: /your table is booked/i })
    ).toBeInTheDocument();
    expect(screen.getByText(FUTURE_DATE)).toBeInTheDocument();
    expect(screen.getByText("20:00")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Anniversary")).toBeInTheDocument();
    // The confirmation now matches what was actually collected.
    expect(screen.getByText("ada@example.com")).toBeInTheDocument();
    // In the summary, and again where it says to quote it when calling.
    expect(screen.getAllByText(/^LL-[A-Z2-9]{6}$/)).toHaveLength(2);
  });

  test("clears the stored booking once the reservation is made", () => {
    renderBookingPage();

    setDate(FUTURE_DATE);
    pick(timeField(), "19:00");
    pick(occasionField(), "Birthday");
    fillDetails();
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
    pick(timeField(), "19:00");
    pick(occasionField(), "Birthday");
    fillDetails();
    userEvent.click(submitButton());

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: /reserve a table/i })
    ).toBeInTheDocument();
  });
});

describe("createReference", () => {
  test("makes a short LL- code from unambiguous characters", () => {
    expect(createReference()).toMatch(/^LL-[A-HJ-NP-Z2-9]{6}$/);
  });

  test("uses the random source it is given", () => {
    expect(createReference(() => 0)).toBe("LL-AAAAAA");
  });
});
