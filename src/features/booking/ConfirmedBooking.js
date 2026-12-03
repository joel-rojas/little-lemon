import { useLocation } from "react-router-dom";
import useDocumentTitle from "../../shared/hooks/useDocumentTitle";
import Button from "../../shared/ui/button/button";
import { EMAIL, PHONE } from "../../shared/contact";
import ROUTES from "../../app/routes";
import "./Booking.css";

// An email to the restaurant with the booking already written in, so asking
// for a change is one tap rather than a blank message.
function changeRequestHref(booking) {
  const subject = booking.reference
    ? `Change or cancel reservation ${booking.reference}`
    : "Change or cancel my reservation";
  const body = [
    "Hello Little Lemon,",
    "",
    "I would like to change / cancel this reservation:",
    booking.reference && `Reference: ${booking.reference}`,
    booking.name && `Name: ${booking.name}`,
    `Date: ${booking.date}`,
    `Time: ${booking.time}`,
    `Guests: ${booking.guests}`,
    "",
    "Thank you",
  ]
    .filter((line) => line !== undefined && line !== false && line !== null)
    .join("\n");
  return `mailto:${EMAIL.address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function ConfirmedBooking() {
  useDocumentTitle("Reservation confirmed");
  const { state } = useLocation();
  const booking = state?.booking;

  return (
    <section className="booking" aria-labelledby="confirmed-title">
      <div className="booking__inner container">
        <h1 className="booking__title" id="confirmed-title">Your table is booked</h1>

        <div className="booking__confirmation">
          {booking ? (
            <p>
              Thank you{booking.name ? `, ${booking.name}` : ""}. We have your
              reservation
              {booking.email ? (
                <>
                  {" "}and are sending the details to <strong>{booking.email}</strong>
                </>
              ) : null}
              .
            </p>
          ) : (
            <p>Thank you. We have your reservation.</p>
          )}

          {booking && (
            <dl className="booking__summary">
              {booking.reference && (
                <>
                  <dt>Reference</dt>
                  <dd>{booking.reference}</dd>
                </>
              )}
              <dt>Date</dt>
              <dd>{booking.date}</dd>
              <dt>Time</dt>
              <dd>{booking.time}</dd>
              <dt>Guests</dt>
              <dd>{booking.guests}</dd>
              <dt>Occasion</dt>
              <dd>{booking.occasion || "No occasion given"}</dd>
            </dl>
          )}

          <section className="booking__change" aria-labelledby="change-title">
            <h2 className="booking__change-title" id="change-title">
              Need to change or cancel?
            </h2>
            <p>
              Let us know at least two hours before your booking
              {booking?.reference ? (
                <>
                  {" "}and quote reference <strong>{booking.reference}</strong>
                </>
              ) : null}
              . Call us on <a href={PHONE.href}>{PHONE.label}</a>
              {booking ? (
                <>
                  , or{" "}
                  <a href={changeRequestHref(booking)}>
                    email us with this booking filled in
                  </a>
                </>
              ) : (
                <>
                  , or email <a href={EMAIL.href}>{EMAIL.label}</a>
                </>
              )}
              .
            </p>
          </section>

          <div className="booking__actions">
            <Button href={ROUTES.home} size="md">Back to the homepage</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
