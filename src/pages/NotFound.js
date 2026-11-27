import useDocumentTitle from "../shared/hooks/useDocumentTitle";
import Button from "../shared/ui/button/button";
import ROUTES from "../app/routes";
import "./page.css";

export default function NotFound() {
  useDocumentTitle("Page not found");

  return (
    <section className="page" aria-labelledby="page-title">
      <div className="page__inner container">
        <h1 className="page__title" id="page-title">We could not find that page</h1>
        <p className="page__lead">
          The link may be out of date, or the address mistyped. Everything on
          the menu is still where you left it.
        </p>
        <Button href={ROUTES.home} size="md">Back to the homepage</Button>
      </div>
    </section>
  );
}
