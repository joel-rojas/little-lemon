import { useEffect, useRef, useState } from "react";
import Button from "../../shared/ui/button/button";
import Dropdown from "../../shared/ui/dropdown/dropdown";
import GlassesIcon from "../../shared/icons/GlassesIcon";
import ClockIcon from "../../shared/icons/ClockIcon";
import { PHONE } from "../../shared/contact";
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

// Deliberately simple: something@something.something. The confirmation email
// is the real test of an address.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A stable default, so a form rendered without times does not see a "new"
// list on every render.
const NO_TIMES = [];

// In the order the fields appear: the first invalid one gets focus.
const FIELD_IDS = {
  date: "res-date",
  time: "res-time",
  guests: "guests",
  occasion: "occasion",
  name: "res-name",
  email: "res-email",
};

// What the hint beside the disabled button asks for, per field: [when the
// field is empty, when it is filled in but wrong].
const STILL_NEEDED = {
  date: ["a date", "a date from today on"],
  time: ["a time", "an available time"],
  guests: ["the number of guests", "a guest count from 1 to 10"],
  occasion: ["an occasion", "an occasion"],
  name: ["your name", "your name"],
  email: ["your email", "a valid email"],
};

export function today() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function isBlank(value) {
  return value === "" || value === null || value === undefined;
}

export function validateBooking(
  { date, time, guests, occasion, name, email },
  availableTimes = []
) {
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
  if (isBlank(guests)) {
    errors.guests = "Tell us how many are coming.";
  } else if (Number.isInteger(count) && count > MAX_GUESTS) {
    errors.guests = `We take online bookings for up to ${MAX_GUESTS} guests. For a larger group, please call us on ${PHONE.label}.`;
  } else if (!Number.isInteger(count) || count < MIN_GUESTS) {
    errors.guests = `Choose between ${MIN_GUESTS} and ${MAX_GUESTS} guests.`;
  }

  if (!occasion) {
    errors.occasion = "Choose an occasion.";
  }

  if (!name?.trim()) {
    errors.name = "Tell us the name for the booking.";
  }

  if (!email?.trim()) {
    errors.email = "Tell us where to send your confirmation.";
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Enter an email address like name@example.com.";
  }

  return errors;
}

function joinList(items) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * The sentence shown beside the disabled submit button: everything still
 * missing, so nobody is left looking at a greyed-out button with no reason.
 */
export function stillNeeded(errors, values) {
  const items = Object.keys(FIELD_IDS)
    .filter((field) => errors[field])
    .map((field) => STILL_NEEDED[field][isBlank(values[field]) ? 0 : 1]);
  return items.length
    ? `To make your reservation, we still need ${joinList(items)}.`
    : "";
}

export default function BookingForm({ availableTimes = NO_TIMES, dispatch, submitForm }) {
  const [restored] = useState(readBooking);
  const [date, setDate] = useState(restored?.date ?? "");
  // No time is chosen for the guest: one appears only once they pick it.
  const [time, setTime] = useState(restored?.time ?? "");
  const [guests, setGuests] = useState(restored?.guests ?? 1);
  const [occasion, setOccasion] = useState(restored?.occasion ?? "");
  const [name, setName] = useState(restored?.name ?? "");
  const [email, setEmail] = useState(restored?.email ?? "");

  const [timesNotice, setTimesNotice] = useState("");
  const previousTimes = useRef(availableTimes);
  const [touched, setTouched] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitFailed, setSubmitFailed] = useState(false);

  const values = { date, time, guests, occasion, name, email };
  const errors = validateBooking(values, availableTimes);
  const isValid = Object.keys(errors).length === 0;
  const missing = stillNeeded(errors, values);

  // When the list of times changes (a new date), say so on screen, and if the
  // chosen time is no longer offered, clear it and say that too, rather than
  // quietly swapping in a time the guest never picked.
  useEffect(() => {
    const listChanged = previousTimes.current !== availableTimes;
    previousTimes.current = availableTimes;

    const dropped = time && !availableTimes.includes(time);
    if (dropped) setTime("");
    if (!listChanged) return;

    const count = availableTimes.length
      ? `${availableTimes.length} times available on the date you chose.`
      : "No times available on the date you chose. Try another date, or call us.";
    setTimesNotice(
      dropped
        ? `${time} is not available on the date you chose, so please choose another time. ${count}`
        : count
    );
  }, [availableTimes, time]);

  useEffect(() => {
    writeBooking({ date, time, guests, occasion, name, email });
  }, [date, time, guests, occasion, name, email]);

  function markTouched(field) {
    setTouched((current) => ({ ...current, [field]: true }));
  }

  function handleDateChange(event) {
    const nextDate = event.target.value;
    setDate(nextDate);
    markTouched("date");
    dispatch?.({ type: "dateChanged", date: nextDate });
  }

  function handleTimeChange(nextTime) {
    setTime(nextTime);
    setTimesNotice("");
    markTouched("time");
  }

  function handleOccasionChange(nextOccasion) {
    setOccasion(nextOccasion);
    markTouched("occasion");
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

    const booking = {
      date,
      time,
      guests: Number(guests),
      occasion,
      name: name.trim(),
      email: email.trim(),
    };
    if (submitForm && !submitForm(booking)) setSubmitFailed(true);
  }

  // A field's message appears once the guest has been through that field, or
  // has tried to submit, never for a field they have not reached yet.
  function errorFor(field) {
    return touched[field] || hasSubmitted ? errors[field] : undefined;
  }

  function describedBy(field, ...extra) {
    const ids = extra.filter(Boolean);
    if (errorFor(field)) ids.push(`${FIELD_IDS[field]}-error`);
    return ids.length ? ids.join(" ") : undefined;
  }

  function errorMessage(field) {
    const message = errorFor(field);
    return message ? (
      <p className="booking-form__error" id={`${FIELD_IDS[field]}-error`}>{message}</p>
    ) : null;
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
        {errorMessage("date")}
      </div>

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
          describedBy={describedBy("time", timesNotice && "res-time-notice")}
        />
        {/* Always in the page, so screen readers are listening when it
            changes; empty, it takes no space (see BookingForm.css). */}
        <p className="booking-form__hint booking-form__notice" id="res-time-notice" role="status">
          {timesNotice}
        </p>
        {errorMessage("time")}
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
          onChange={(event) => setGuests(event.target.value)}
          onBlur={() => markTouched("guests")}
          required
          aria-invalid={errorFor("guests") ? true : undefined}
          aria-describedby={describedBy("guests", "guests-hint")}
        />
        <p className="booking-form__hint" id="guests-hint">
          Up to {MAX_GUESTS} guests online. For a larger group, call us on{" "}
          <a href={PHONE.href}>{PHONE.label}</a>.
        </p>
        {errorMessage("guests")}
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
        {errorMessage("occasion")}
      </div>

      <div className="booking-form__field">
        <label htmlFor="res-name">Name for the booking</label>
        <input
          type="text"
          id="res-name"
          name="res-name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          onBlur={() => markTouched("name")}
          required
          aria-invalid={errorFor("name") ? true : undefined}
          aria-describedby={describedBy("name")}
        />
        {errorMessage("name")}
      </div>

      <div className="booking-form__field">
        <label htmlFor="res-email">Email for your confirmation</label>
        <input
          type="email"
          id="res-email"
          name="res-email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          onBlur={() => markTouched("email")}
          required
          aria-invalid={errorFor("email") ? true : undefined}
          aria-describedby={describedBy("email")}
        />
        {errorMessage("email")}
      </div>

      {submitFailed && (
        <p className="booking-form__error" role="alert">
          We could not save your reservation. Please try again, or call us on{" "}
          <a href={PHONE.href}>{PHONE.label}</a> and we will take it over the
          phone.
        </p>
      )}

      {missing && (
        <p className="booking-form__hint" id="booking-form-missing">
          {missing}
        </p>
      )}

      {/* The brief asks for an aria-label on this button. It repeats the
          visible text so that screen readers and voice control use the same
          name sighted users see (WCAG 2.5.3, Label in Name). */}
      <Button
        type="submit"
        size="md"
        disabled={!isValid}
        aria-label="Make your reservation"
        aria-describedby={missing ? "booking-form-missing" : undefined}
      >
        Make your reservation
      </Button>
    </form>
  );
}
