import { useEffect, useState } from "react";
import Button from "../../shared/ui/button/button";
import Dropdown from "../../shared/ui/dropdown/dropdown";
import GlassesIcon from "../../shared/icons/GlassesIcon";
import ClockIcon from "../../shared/icons/ClockIcon";
import { readBooking, writeBooking } from "./bookingStorage";
import "./BookingForm.css";

const OCCASIONS = [
  "Birthday",
  "Anniversary",
  "Engagement",
  "Graduation",
  "Date night",
  "Business meal",
  "Family gathering",
  "Other",
];

const MIN_GUESTS = 1;
const MAX_GUESTS = 10;

const FIELD_IDS = {
  date: "res-date",
  time: "res-time",
  guests: "guests",
};

export function today() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function validateBooking({ date, time, guests }, availableTimes = []) {
  const errors = {};

  if (!date) {
    errors.date = "Choose the date you would like to book.";
  } else if (date < today()) {
    errors.date = "Choose today or a later date.";
  }

  if (!time) {
    errors.time = "Choose a time.";
  } else if (!availableTimes.includes(time)) {
    errors.time = "That time is not available on the date you chose.";
  }

  const count = Number(guests);
  if (guests === "" || guests === null || guests === undefined) {
    errors.guests = "Tell us how many are coming.";
  } else if (!Number.isInteger(count) || count < MIN_GUESTS || count > MAX_GUESTS) {
    errors.guests = `Choose between ${MIN_GUESTS} and ${MAX_GUESTS} guests.`;
  }

  return errors;
}

export default function BookingForm({ availableTimes = [], dispatch, submitForm }) {
  const [restored] = useState(readBooking);
  const [date, setDate] = useState(restored?.date ?? "");
  const [time, setTime] = useState(restored?.time ?? availableTimes[0] ?? "");
  const [guests, setGuests] = useState(restored?.guests ?? 1);
  const [occasion, setOccasion] = useState(restored?.occasion ?? "");

  const [errors, setErrors] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);

  useEffect(() => {
    if (!availableTimes.includes(time)) {
      setTime(availableTimes[0] ?? "");
    }
  }, [availableTimes, time]);

  useEffect(() => {
    writeBooking({ date, time, guests, occasion });
  }, [date, time, guests, occasion]);

  useEffect(() => {
    if (!hasSubmitted) return;
    setErrors(validateBooking({ date, time, guests }, availableTimes));
  }, [hasSubmitted, date, time, guests, availableTimes]);

  function handleDateChange(event) {
    const nextDate = event.target.value;
    setDate(nextDate);
    dispatch?.({ type: "dateChanged", date: nextDate });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setHasSubmitted(true);
    setSubmitFailed(false);

    const nextErrors = validateBooking({ date, time, guests }, availableTimes);
    setErrors(nextErrors);

    const firstInvalid = Object.keys(FIELD_IDS).find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    const booking = { date, time, guests: Number(guests), occasion };
    if (submitForm && !submitForm(booking)) setSubmitFailed(true);
  }

  const describedBy = (field) =>
    errors[field] ? `${FIELD_IDS[field]}-error` : undefined;

  return (
    <form className="booking-form" onSubmit={handleSubmit} noValidate>
      <div className="booking-form__field">
        <label htmlFor="res-date">Choose date</label>
        <input
          type="date"
          id="res-date"
          name="res-date"
          value={date}
          min={today()}
          onChange={handleDateChange}
          required
          aria-invalid={errors.date ? true : undefined}
          aria-describedby={describedBy("date")}
        />
        {errors.date && (
          <p className="booking-form__error" id="res-date-error">{errors.date}</p>
        )}
      </div>

      <div className="booking-form__field">
        <Dropdown
          id="res-time"
          name="res-time"
          label="Choose time"
          placeholder="Select time"
          options={availableTimes}
          value={time}
          onChange={setTime}
          icon={<ClockIcon />}
          invalid={Boolean(errors.time)}
          describedBy={describedBy("time")}
        />
        {errors.time && (
          <p className="booking-form__error" id="res-time-error">{errors.time}</p>
        )}
      </div>

      <div className="booking-form__field">
        <label htmlFor="guests">Number of guests</label>
        <input
          type="number"
          id="guests"
          name="guests"
          placeholder="1"
          min={MIN_GUESTS}
          max={MAX_GUESTS}
          value={guests}
          onChange={(event) => setGuests(event.target.value)}
          required
          aria-invalid={errors.guests ? true : undefined}
          aria-describedby={describedBy("guests")}
        />
        {errors.guests && (
          <p className="booking-form__error" id="guests-error">{errors.guests}</p>
        )}
      </div>

      <Dropdown
        id="occasion"
        name="occasion"
        label="Occasion"
        placeholder="Select occasion"
        options={OCCASIONS}
        value={occasion}
        onChange={setOccasion}
        icon={<GlassesIcon />}
      />

      {submitFailed && (
        <p className="booking-form__error" role="alert">
          We could not save your reservation. Please try again, or call us and
          we will take it over the phone.
        </p>
      )}

      <Button type="submit" size="md">Make Your reservation</Button>
    </form>
  );
}
