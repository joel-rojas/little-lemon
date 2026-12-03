import { useEffect, useRef, useState } from "react";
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
  occasion: "occasion",
};

export function today() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function validateBooking({ date, time, guests, occasion }, availableTimes = []) {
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

  if (!occasion) {
    errors.occasion = "Choose an occasion.";
  }

  return errors;
}

export default function BookingForm({ availableTimes = [], dispatch, submitForm }) {
  const [restored] = useState(readBooking);
  const [date, setDate] = useState(restored?.date ?? "");
  const [time, setTime] = useState(restored?.time ?? availableTimes[0] ?? "");
  const [guests, setGuests] = useState(restored?.guests ?? 1);
  const [occasion, setOccasion] = useState(restored?.occasion ?? "");

  const [timesNotice, setTimesNotice] = useState("");
  const isFirstTimes = useRef(true);
  const [touched, setTouched] = useState({});
  const [dirty, setDirty] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);

  const errors = validateBooking({ date, time, guests, occasion }, availableTimes);
  const isValid = Object.keys(errors).length === 0;

  useEffect(() => {
    if (!availableTimes.includes(time)) {
      setTime(availableTimes[0] ?? "");
    }
  }, [availableTimes, time]);

  useEffect(() => {
    if (isFirstTimes.current) {
      isFirstTimes.current = false;
      return;
    }
    setTimesNotice(
      availableTimes.length
        ? `${availableTimes.length} times available on the date you chose.`
        : "No times available on the date you chose."
    );
  }, [availableTimes]);

  useEffect(() => {
    writeBooking({ date, time, guests, occasion });
  }, [date, time, guests, occasion]);

  function markTouched(...fields) {
    setTouched((current) => {
      const next = { ...current };
      fields.forEach((field) => { next[field] = true; });
      return next;
    });
  }

  function markDirty() {
    setDirty(true);
  }

  function handleDateChange(event) {
    const nextDate = event.target.value;
    setDate(nextDate);
    markTouched("date", "time");
    markDirty();
    dispatch?.({ type: "dateChanged", date: nextDate });
  }

  function handleTimeChange(nextTime) {
    setTime(nextTime);
    markTouched("time");
    markDirty();
  }

  function handleOccasionChange(nextOccasion) {
    setOccasion(nextOccasion);
    markTouched("occasion");
    markDirty();
  }

  function handleGuestsChange(event) {
    setGuests(event.target.value);
    markDirty();
  }

  function handleSubmit(event) {
    event.preventDefault();
    setHasSubmitted(true);
    setSubmitFailed(false);

    const firstInvalid = Object.keys(FIELD_IDS).find((field) => errors[field]);
    if (firstInvalid) {
      document.getElementById(FIELD_IDS[firstInvalid])?.focus();
      return;
    }

    const booking = { date, time, guests: Number(guests), occasion };
    if (submitForm && !submitForm(booking)) setSubmitFailed(true);
  }

  function errorFor(field) {
    return dirty || touched[field] || hasSubmitted ? errors[field] : undefined;
  }

  function describedBy(field) {
    return errorFor(field) ? `${FIELD_IDS[field]}-error` : undefined;
  }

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
          onBlur={() => markTouched("date")}
          required
          aria-invalid={errorFor("date") ? true : undefined}
          aria-describedby={describedBy("date")}
        />
        {errorFor("date") && (
          <p className="booking-form__error" id="res-date-error">{errorFor("date")}</p>
        )}
      </div>

      <p className="visually-hidden" role="status">{timesNotice}</p>

      <div className="booking-form__field">
        <Dropdown
          id="res-time"
          name="res-time"
          label="Choose time"
          placeholder="Select time"
          options={availableTimes}
          value={time}
          onChange={handleTimeChange}
          icon={<ClockIcon />}
          invalid={Boolean(errorFor("time"))}
          describedBy={describedBy("time")}
        />
        {errorFor("time") && (
          <p className="booking-form__error" id="res-time-error">{errorFor("time")}</p>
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
          step="1"
          inputMode="numeric"
          value={guests}
          onChange={handleGuestsChange}
          onBlur={() => markTouched("guests")}
          required
          aria-invalid={errorFor("guests") ? true : undefined}
          aria-describedby={describedBy("guests")}
        />
        {errorFor("guests") && (
          <p className="booking-form__error" id="guests-error">{errorFor("guests")}</p>
        )}
      </div>

      <div className="booking-form__field">
        <Dropdown
          id="occasion"
          name="occasion"
          label="Occasion"
          placeholder="Select occasion"
          options={OCCASIONS}
          value={occasion}
          onChange={handleOccasionChange}
          icon={<GlassesIcon />}
          invalid={Boolean(errorFor("occasion"))}
          describedBy={describedBy("occasion")}
        />
        {errorFor("occasion") && (
          <p className="booking-form__error" id="occasion-error">{errorFor("occasion")}</p>
        )}
      </div>

      {submitFailed && (
        <p className="booking-form__error" role="alert">
          We could not save your reservation. Please try again, or call us and
          we will take it over the phone.
        </p>
      )}

      <Button type="submit" size="md" disabled={!isValid} aria-label="On Click">
        Make Your reservation
      </Button>
    </form>
  );
}
