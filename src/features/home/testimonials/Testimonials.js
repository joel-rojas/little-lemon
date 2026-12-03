import { useEffect, useRef, useState } from "react";
import TestimonialCard from "./TestimonialCard";
import testimonials from "./testimonials.data";
import "./Testimonials.css";

function useOverflows(ref) {
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const check = () => setOverflows(element.scrollWidth > element.clientWidth + 1);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [ref]);

  return overflows;
}

export default function Testimonials() {
  const listRef = useRef(null);
  const scrollable = useOverflows(listRef);

  return (
    <section className="testimonials" aria-labelledby="testimonials-title">
      <div className="testimonials__inner container">
        <h2 className="testimonials__title" id="testimonials-title">Testimonials</h2>

        <ul
          className="testimonials__list"
          ref={listRef}
          tabIndex={scrollable ? 0 : undefined}
        >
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
