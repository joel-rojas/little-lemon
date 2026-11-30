import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../../app/App";

const ROUTER_FUTURE = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

function renderBookingPage() {
  return render(
    <MemoryRouter initialEntries={["/reservations"]} future={ROUTER_FUTURE}>
      <App />
    </MemoryRouter>
  );
}

describe("BookingForm", () => {
  test("renders every reservation field", () => {
    renderBookingPage();
    expect(screen.getByLabelText(/choose date/i)).toHaveAttribute("type", "date");
    expect(screen.getByLabelText(/choose time/i).tagName).toBe("SELECT");
    expect(screen.getByLabelText(/number of guests/i)).toHaveAttribute("type", "number");
    expect(screen.getByRole("combobox", { name: /occasion/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /make your reservation/i })
    ).toHaveAttribute("type", "submit");
  });

  test("the time field is populated from availableTimes", () => {
    renderBookingPage();
    const options = within(screen.getByLabelText(/choose time/i)).getAllByRole("option");
    expect(options.map((o) => o.value)).toEqual([
      "17:00",
      "18:00",
      "19:00",
      "20:00",
      "21:00",
      "22:00",
    ]);
  });

  test("the occasion dropdown offers the two occasions", () => {
    renderBookingPage();
    userEvent.click(screen.getByRole("combobox", { name: /occasion/i }));
    const options = within(screen.getByRole("listbox")).getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["Birthday", "Anniversary"]);
  });

  test("the guest count is bounded", () => {
    renderBookingPage();
    const guests = screen.getByLabelText(/number of guests/i);
    expect(guests).toHaveAttribute("min", "1");
    expect(guests).toHaveAttribute("max", "10");
    expect(guests).toHaveValue(1);
  });

  test("each field holds what the user enters", () => {
    renderBookingPage();
    fireEvent.change(screen.getByLabelText(/choose date/i), {
      target: { value: "2026-12-24" },
    });
    fireEvent.change(screen.getByLabelText(/choose time/i), {
      target: { value: "20:00" },
    });
    fireEvent.change(screen.getByLabelText(/number of guests/i), {
      target: { value: "4" },
    });
    userEvent.click(screen.getByRole("combobox", { name: /occasion/i }));
    userEvent.click(screen.getByRole("option", { name: "Anniversary" }));

    expect(screen.getByLabelText(/choose date/i)).toHaveValue("2026-12-24");
    expect(screen.getByLabelText(/choose time/i)).toHaveValue("20:00");
    expect(screen.getByLabelText(/number of guests/i)).toHaveValue(4);
    expect(screen.getByRole("combobox", { name: /occasion/i })).toHaveTextContent(
      "Anniversary"
    );
  });

  test("submitting carries the reservation to the confirmation page", () => {
    renderBookingPage();
    fireEvent.change(screen.getByLabelText(/choose date/i), {
      target: { value: "2026-12-24" },
    });
    fireEvent.change(screen.getByLabelText(/choose time/i), {
      target: { value: "20:00" },
    });
    fireEvent.change(screen.getByLabelText(/number of guests/i), {
      target: { value: "4" },
    });
    userEvent.click(screen.getByRole("combobox", { name: /occasion/i }));
    userEvent.click(screen.getByRole("option", { name: "Anniversary" }));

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
