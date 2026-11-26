export default function TestimonialCard({ name, rating, avatar, quote }) {
  return (
    <figure className="testimonial">
      <p className="testimonial__rating">
        <span className="visually-hidden">Rated </span>
        {rating}
      </p>
      <div className="testimonial__person">
        <img
          className="testimonial__avatar"
          src={avatar}
          alt=""
          width="47"
          height="46"
        />
        <figcaption className="testimonial__name">{name}</figcaption>
      </div>
      <blockquote className="testimonial__quote">{quote}</blockquote>
    </figure>
  );
}
