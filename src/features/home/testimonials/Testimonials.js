import TestimonialCard from "./TestimonialCard";
import testimonials from "./testimonials.data";
import "./Testimonials.css";

export default function Testimonials() {
  return (
    <section className="testimonials" aria-labelledby="testimonials-title">
      <div className="testimonials__inner container">
        <h2 className="testimonials__title" id="testimonials-title">Testimonials</h2>

        <ul className="testimonials__list">
          {testimonials.map((item) => (
            <li key={item.id} className="testimonials__item">
              <TestimonialCard {...item} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
