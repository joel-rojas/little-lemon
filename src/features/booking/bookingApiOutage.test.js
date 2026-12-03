/* global fetchAPI, submitAPI */
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BookingPage, {
  initializeTimes,
  updateTimes,
  isBookingApiReady,
} from "./BookingPage";

const ROUTER_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true };

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/reservations"]} future={ROUTER_FUTURE}>
      <BookingPage />
    </MemoryRouter>
  );
}

describe("when the booking API script never loaded", () => {
  let savedFetch;
  let savedSubmit;

  beforeEach(() => {
    savedFetch = fetchAPI;
    savedSubmit = submitAPI;
    delete global.fetchAPI;
    delete global.submitAPI;
  });

  afterEach(() => {
    global.fetchAPI = savedFetch;
    global.submitAPI = savedSubmit;
  });

  test("the page still renders instead of crashing", () => {
    renderPage();
    expect(
      screen.getByRole("heading", { level: 1, name: /reserve a table/i })
    ).toBeInTheDocument();
  });

  test("it tells the guest how to book instead", () => {
    renderPage();
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent(/online booking is unavailable/i);
    expect(
      within(alert).getByRole("link", { name: /\+1 \(123\) 456-7890/ })
    ).toHaveAttribute("href", "tel:+11234567890");
    expect(
      within(alert).getByRole("link", { name: /info@littlelemon\.com/ })
    ).toHaveAttribute("href", "mailto:info@littlelemon.com");
  });

  test("the form is not offered", () => {
    renderPage();
    expect(screen.queryByLabelText(/choose date/i)).not.toBeInTheDocument();
  });

  test("initializeTimes returns an empty list rather than throwing", () => {
    expect(() => initializeTimes()).not.toThrow();
    expect(initializeTimes()).toEqual([]);
  });

  test("updateTimes returns an empty list rather than throwing", () => {
    expect(() =>
      updateTimes([], { type: "dateChanged", date: "2026-01-01" })
    ).not.toThrow();
    expect(updateTimes([], { type: "dateChanged", date: "2026-01-01" })).toEqual([]);
  });

  test("the readiness check reports false", () => {
    expect(isBookingApiReady()).toBe(false);
  });
});

describe("when the booking API script is present", () => {
  test("the readiness check reports true", () => {
    expect(isBookingApiReady()).toBe(true);
  });

  test("the form is offered", () => {
    renderPage();
    expect(screen.getByLabelText(/choose date/i)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
