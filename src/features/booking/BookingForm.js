import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../shared/ui/button/button";
import ROUTES from "../../app/routes";
import "./BookingForm.css";

const TIMES = ["17:00", "18:00", "19:00", "20:00", "21:00", "22:00"];
const OCCASIONS = ["Birthday", "Anniversary"];

export default function BookingForm() {
  const navigate = useNavigate();

  const [availableTimes] = useState(TIMES);
  const [date, setDate] = useState("");
  const [time, setTime] = useState(TIMES[0]);
  const [guests, setGuests] = useState(1);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);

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
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </div>

      <div className="booking-form__field">
        <label htmlFor="res-time">Choose time</label>
        <select
          id="res-time"
          name="res-time"
          value={time}
          onChange={(event) => setTime(event.target.value)}
          required
        >
          {availableTimes.map((available) => (
            <option key={available} value={available}>{available}</option>
          ))}
        </select>
      </div>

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

      <div className="booking-form__field">
        <label htmlFor="occasion">Occasion</label>
        <select
          id="occasion"
          name="occasion"
          value={occasion}
          onChange={(event) => setOccasion(event.target.value)}
        >
          {OCCASIONS.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </div>

      <Button type="submit" size="md">Make Your reservation</Button>
    </form>
  );
}
