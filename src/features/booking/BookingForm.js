import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../shared/ui/button/button";
import Dropdown from "../../shared/ui/dropdown/dropdown";
import GlassesIcon from "../../shared/icons/GlassesIcon";
import ClockIcon from "../../shared/icons/ClockIcon";
import ROUTES from "../../app/routes";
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

export default function BookingForm({ availableTimes = [], dispatch }) {
  const navigate = useNavigate();

  const [date, setDate] = useState("");
  const [time, setTime] = useState(availableTimes[0] ?? "");
  const [guests, setGuests] = useState(1);
  const [occasion, setOccasion] = useState("");

  useEffect(() => {
    if (!availableTimes.includes(time)) {
      setTime(availableTimes[0] ?? "");
    }
  }, [availableTimes, time]);

  function handleDateChange(event) {
    const nextDate = event.target.value;
    setDate(nextDate);
    dispatch?.({ type: "dateChanged", date: nextDate });
  }

  function handleSubmit(event) {
    event.preventDefault();
    navigate(ROUTES.reservationsConfirmed, {
      state: { booking: { date, time, guests: Number(guests), occasion } },
    });
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <div className="booking-form__field">
        <label htmlFor="res-date">Choose date</label>
        <input
          type="date"
          id="res-date"
          name="res-date"
          value={date}
          onChange={handleDateChange}
          required
        />
      </div>

      <Dropdown
        id="res-time"
        name="res-time"
        label="Choose time"
        placeholder="Select time"
        options={availableTimes}
        value={time}
        onChange={setTime}
        icon={<ClockIcon />}
      />

      <div className="booking-form__field">
        <label htmlFor="guests">Number of guests</label>
        <input
          type="number"
          id="guests"
          name="guests"
          placeholder="1"
          min="1"
          max="10"
          value={guests}
          onChange={(event) => setGuests(event.target.value)}
          required
        />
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

      <Button type="submit" size="md">Make Your reservation</Button>
    </form>
  );
}
