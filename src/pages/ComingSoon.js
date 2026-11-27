import useDocumentTitle from "../shared/hooks/useDocumentTitle";
import Button from "../shared/ui/button/button";
import ROUTES from "../app/routes";
import "./page.css";

/**
 * Stands in for the destinations the navigation offers but the design does not
 * cover: About, Menu, Order Online and Login. Routing them here keeps every
 * nav link honest — it goes somewhere, and says what it is — instead of
 * dead-ending on a 404.
 */
export default function ComingSoon({ title, description }) {
  useDocumentTitle(title);

  return (
    <section className="page" aria-labelledby="page-title">
      <div className="page__inner container">
        <h1 className="page__title" id="page-title">{title}</h1>
        <p className="page__lead">{description}</p>
        <Button href={ROUTES.reservations} size="md">Reserve a Table</Button>
      </div>
    </section>
  );
}
