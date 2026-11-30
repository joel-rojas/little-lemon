import useDocumentTitle from "../../shared/hooks/useDocumentTitle";
import BookingForm from "./BookingForm";
import "./Booking.css";

export default function BookingPage() {
  useDocumentTitle("Reserve a Table");

  return (
    <section className="booking" aria-labelledby="booking-title">
      <div className="booking__inner container">
        <h1 className="booking__title" id="booking-title">Reserve a Table</h1>
        <p className="booking__lead">
          Tell us when you would like to join us and how many are coming, and
          we will hold a table for you.
        </p>

        <BookingForm />

        <p className="booking__note">
          Prefer to speak to someone? Call us on{" "}
          <a href="tel:+11234567890">+1 (123) 456-7890</a> and we will take
          your booking by phone.
        </p>
      </div>
    </section>
  );
}
