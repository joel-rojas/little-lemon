import { Link } from "react-router-dom";
import DeliveryIcon from "../../../shared/icons/DeliveryIcon";
import ROUTES from "../../../app/routes";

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
        {/* Deliberately the router's Link rather than our shared one: this
            card draws its own type and colour, and the shared .link base
            would collide with .special__order at equal specificity. */}
        <Link to={ROUTES.orderOnline} className="special__order">
          Order a delivery
          <DeliveryIcon />
          <span className="visually-hidden"> — {name}</span>
        </Link>
      </div>
    </article>
  );
}
