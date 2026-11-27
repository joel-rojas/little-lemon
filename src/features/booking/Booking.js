import useDocumentTitle from "../../shared/hooks/useDocumentTitle";
import "./Booking.css";

/**
 * The reservation page.
 *
 * Phase 4 establishes the route and the page frame. The form itself — state
 * via useReducer, the fetchAPI/submitAPI pair, validation and error
 * messaging — is Phase 5, and lands in this file's placeholder region.
 */
export default function Booking() {
  useDocumentTitle("Reserve a Table");

  return (
    <section className="booking" aria-labelledby="booking-title">
      <div className="booking__inner container">
        <h1 className="booking__title" id="booking-title">Reserve a Table</h1>
        <p className="booking__lead">
          Tell us when you would like to join us and how many are coming, and
          we will hold a table for you. Reservations open thirty days ahead.
        </p>
        <p className="booking__placeholder">
          The reservation form is being built. In the meantime, call us on{" "}
          <a href="tel:+11234567890">+1 (123) 456-7890</a> and we will take
          your booking by phone.
        </p>
      </div>
    </section>
  );
}
