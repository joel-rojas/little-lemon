/* global fetchAPI, submitAPI */
import { useReducer } from "react";
import { useNavigate } from "react-router-dom";
import useDocumentTitle from "../../shared/hooks/useDocumentTitle";
import BookingForm from "./BookingForm";
import ROUTES from "../../app/routes";
import { clearBooking, readBooking } from "./bookingStorage";
import { createReference } from "./bookingReference";
import { EMAIL, PHONE } from "../../shared/contact";
import "./Booking.css";

export function isBookingApiReady() {
  return typeof fetchAPI === "function" && typeof submitAPI === "function";
}

export function initializeTimes() {
  if (typeof fetchAPI !== "function") return [];
  const stored = readBooking();
  const date = stored?.date ? new Date(stored.date) : new Date();
  return fetchAPI(Number.isNaN(date.getTime()) ? new Date() : date) ?? [];
}

export function updateTimes(availableTimes, action) {
  switch (action.type) {
    case "dateChanged": {
      if (typeof fetchAPI !== "function") return [];
      const date = new Date(action.date);
      return Number.isNaN(date.getTime()) ? [] : fetchAPI(date) ?? [];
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

  const apiReady = isBookingApiReady();

  function submitForm(booking) {
    if (typeof submitAPI !== "function" || !submitAPI(booking)) return false;
    clearBooking();
    navigate(ROUTES.reservationsConfirmed, {
      state: { booking: { ...booking, reference: createReference() } },
    });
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

        <ul className="booking__facts" aria-label="Good to know before you book">
          <li>Online bookings are for 1 to 10 guests. For a larger group, call us.</li>
          <li>The times on offer depend on the date you choose.</li>
          <li>Need to change or cancel? Let us know at least two hours ahead.</li>
        </ul>

        {apiReady ? (
          <BookingForm
            availableTimes={availableTimes}
            dispatch={dispatch}
            submitForm={submitForm}
          />
        ) : (
          <p className="booking__unavailable" role="alert">
            Online booking is unavailable at the moment. Please call us on{" "}
            <a href={PHONE.href}>{PHONE.label}</a> or email{" "}
            <a href={EMAIL.href}>{EMAIL.label}</a> and we will book your table
            for you.
          </p>
        )}

        <p className="booking__note">
          Prefer to speak to someone? Call us on{" "}
          <a href={PHONE.href}>{PHONE.label}</a> and we will take your booking
          by phone.
        </p>

        <BookingHelp />
      </div>
    </section>
  );
}

/**
 * Answers to the questions people ask about booking, using only what the
 * restaurant already states elsewhere on the site. Each is a native
 * <details>, so it opens with a click, Enter or Space and needs no script.
 */
function BookingHelp() {
  return (
    <section className="booking__help" aria-labelledby="booking-help-title">
      <h2 className="booking__help-title" id="booking-help-title">
        Booking questions
      </h2>

      <details>
        <summary>How do I change or cancel my reservation?</summary>
        <p>
          Call us on <a href={PHONE.href}>{PHONE.label}</a> or email{" "}
          <a href={EMAIL.href}>{EMAIL.label}</a> at least two hours before
          your booking, and quote the reference on your confirmation.
        </p>
      </details>

      <details>
        <summary>Can I book for more than 10 people?</summary>
        <p>
          Online bookings are for up to 10 guests. For a larger group, call us
          on <a href={PHONE.href}>{PHONE.label}</a> and we will arrange it with
          you.
        </p>
      </details>

      <details>
        <summary>Why can&apos;t I see the time I want?</summary>
        <p>
          The times on offer depend on the date. If the one you want is not
          listed, try another date, or call us and we will check for you.
        </p>
      </details>

      <details>
        <summary>Do I need an account to book?</summary>
        <p>
          No. Reservations are open to everyone. We only ask for a name for
          the booking and an email to send your confirmation to.
        </p>
      </details>

      <details>
        <summary>What happens after I book?</summary>
        <p>
          You will see your booking details and a reference straight away, and
          we email the same details to the address you give us.
        </p>
      </details>
    </section>
  );
}
