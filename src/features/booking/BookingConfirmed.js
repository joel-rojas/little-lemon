import { useLocation } from "react-router-dom";
import useDocumentTitle from "../../shared/hooks/useDocumentTitle";
import Button from "../../shared/ui/button/button";
import ROUTES from "../../app/routes";
import "./Booking.css";

/**
 * Shown after a reservation is submitted.
 *
 * The booking details arrive in router location state rather than the URL: a
 * confirmation is not a page worth bookmarking or sharing, and a reload should
 * not reassert a booking that may no longer exist. When there is no state —
 * someone typed the URL, or reloaded — the page still works and simply omits
 * the summary.
 */
export default function BookingConfirmed() {
  useDocumentTitle("Reservation confirmed");
  const { state } = useLocation();
  const booking = state?.booking;

  return (
    <section className="booking" aria-labelledby="confirmed-title">
      <div className="booking__inner container">
        <h1 className="booking__title" id="confirmed-title">Your table is booked</h1>

        <div className="booking__confirmation">
          <p>
            Thank you — we have your reservation and have sent a confirmation
            by email. Please let us know at least two hours ahead if your plans
            change.
          </p>

          {booking && (
            <dl className="booking__summary">
              <dt>Date</dt>
              <dd>{booking.date}</dd>
              <dt>Time</dt>
              <dd>{booking.time}</dd>
              <dt>Guests</dt>
              <dd>{booking.guests}</dd>
              <dt>Occasion</dt>
              <dd>{booking.occasion}</dd>
            </dl>
          )}

          <Button href={ROUTES.home} size="md">Back to the homepage</Button>
        </div>
      </div>
    </section>
  );
}
