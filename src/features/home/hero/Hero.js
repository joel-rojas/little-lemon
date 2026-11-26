import Button from "../../../shared/ui/button/button";
import heroDish from "./hero-dish.jpg";
import "./Hero.css";

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__inner">
        <div className="hero__heading">
          <h1 className="hero__title" id="hero-title">Little Lemon</h1>
          <p className="hero__subtitle">Chicago</p>
        </div>

        <p className="hero__text">
          We are a family owned Mediterranean restaurant, focused on
          traditional recipes served with a modern twist.
        </p>

        <img
          className="hero__image"
          src={heroDish}
          alt="Bruschetta topped with tomato and herbs, carried on a slate board"
          width="341"
          height="315"
        />

        <Button className="hero__cta" href="/reservations" size="md">
          Reserve a Table
        </Button>
      </div>
    </section>
  );
}
