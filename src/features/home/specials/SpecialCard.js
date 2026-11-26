import DeliveryIcon from "../../../shared/icons/DeliveryIcon";

export default function SpecialCard({ name, price, description, image, imageAlt }) {
  return (
    <article className="special">
      <img className="special__image" src={image} alt={imageAlt} width="265" height="185" />
      <div className="special__body">
        <div className="special__head">
          <h3 className="special__name">{name}</h3>
          <p className="special__price">{price}</p>
        </div>
        <p className="special__text">{description}</p>
        <a className="special__order" href="/order-online">
          Order a delivery
          <DeliveryIcon />
          <span className="visually-hidden"> — {name}</span>
        </a>
      </div>
    </article>
  );
}
