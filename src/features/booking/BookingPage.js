import { useReducer } from "react";
import useDocumentTitle from "../../shared/hooks/useDocumentTitle";
import BookingForm from "./BookingForm";
import "./Booking.css";

const DEFAULT_TIMES = ["17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];

export function initializeTimes() {
  return DEFAULT_TIMES;
}

export function updateTimes(availableTimes, action) {
  switch (action.type) {
    case "dateChanged":
      return DEFAULT_TIMES;
    default:
      return availableTimes;
  }
}

export default function BookingPage() {
  useDocumentTitle("Reserve a Table");

  const [availableTimes, dispatch] = useReducer(
    updateTimes,
    undefined,
    initializeTimes
  );

  return (
    <section className="booking" aria-labelledby="booking-title">
      <div className="booking__inner container">
        <h1 className="booking__title" id="booking-title">Reserve a Table</h1>
        <p className="booking__lead">
          Tell us when you would like to join us and how many are coming, and
          we will hold a table for you.
        </p>

        <BookingForm availableTimes={availableTimes} dispatch={dispatch} />

        <p className="booking__note">
          Prefer to speak to someone? Call us on{" "}
          <a href="tel:+11234567890">+1 (123) 456-7890</a> and we will take
          your booking by phone.
        </p>
      </div>
    </section>
  );
}
