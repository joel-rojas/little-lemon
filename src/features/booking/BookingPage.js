/* global fetchAPI, submitAPI */
import { useReducer } from "react";
import { useNavigate } from "react-router-dom";
import useDocumentTitle from "../../shared/hooks/useDocumentTitle";
import BookingForm from "./BookingForm";
import ROUTES from "../../app/routes";
import { clearBooking, readBooking } from "./bookingStorage";
import "./Booking.css";

export function initializeTimes() {
  const stored = readBooking();
  const date = stored?.date ? new Date(stored.date) : new Date();
  return fetchAPI(Number.isNaN(date.getTime()) ? new Date() : date);
}

export function updateTimes(availableTimes, action) {
  switch (action.type) {
    case "dateChanged": {
      const date = new Date(action.date);
      return Number.isNaN(date.getTime()) ? [] : fetchAPI(date);
    }
    default:
      return availableTimes;
  }
}

export default function BookingPage() {
  useDocumentTitle("Reserve a Table");
  const navigate = useNavigate();

  const [availableTimes, dispatch] = useReducer(
    updateTimes,
    undefined,
    initializeTimes
  );

  function submitForm(booking) {
    if (!submitAPI(booking)) return false;
    clearBooking();
    navigate(ROUTES.reservationsConfirmed, { state: { booking } });
    return true;
  }

  return (
    <section className="booking" aria-labelledby="booking-title">
      <div className="booking__inner container">
        <h1 className="booking__title" id="booking-title">Reserve a Table</h1>
        <p className="booking__lead">
          Tell us when you would like to join us and how many are coming, and
          we will hold a table for you.
        </p>

        <BookingForm
          availableTimes={availableTimes}
          dispatch={dispatch}
          submitForm={submitForm}
        />

        <p className="booking__note">
          Prefer to speak to someone? Call us on{" "}
          <a href="tel:+11234567890">+1 (123) 456-7890</a> and we will take
          your booking by phone.
        </p>
      </div>
    </section>
  );
}
