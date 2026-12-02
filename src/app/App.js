import { useEffect, useRef } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import './App.css';
import Header from '../layout/Header/Header';
import Footer from '../layout/Footer/Footer';
import Home from '../features/home/Home';
import BookingPage from '../features/booking/BookingPage';
import ConfirmedBooking from '../features/booking/ConfirmedBooking';
import ComingSoon from '../pages/ComingSoon';
import NotFound from '../pages/NotFound';
import ROUTES from './routes';

/**
 * A client-side navigation replaces the page without the browser doing any of
 * the things it normally would, so this does them instead: it puts the
 * viewport back at the top and moves focus into the new <main>.
 *
 * Moving focus is the part that matters. Without it, focus stays on the link
 * that was just clicked — in the header, on a page that no longer exists — so
 * the next Tab carries on through the navigation rather than into the content,
 * and a screen reader is given no reason to start reading anywhere new.
 *
 * It deliberately does nothing on first render: the browser handles a real
 * page load, and stealing focus from the document start would be wrong.
 */
function useRouteChange(mainRef) {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus();
  }, [pathname, mainRef]);
}

function App() {
  const mainRef = useRef(null);
  useRouteChange(mainRef);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      {/* tabIndex -1 makes <main> focusable by script without putting it in
          the tab order. */}
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        <Routes>
          <Route path={ROUTES.home} element={<Home />} />

          <Route path={ROUTES.reservations} element={<BookingPage />} />
          <Route
            path={ROUTES.reservationsConfirmed}
            element={<ConfirmedBooking />}
          />

          {/* Destinations the navigation offers that the design does not
              cover. They route somewhere honest rather than nowhere. */}
          <Route
            path={ROUTES.about}
            element={
              <ComingSoon
                title="About Little Lemon"
                description="Our story, our family and the two brothers who brought their mother's recipes from the Mediterranean to Chicago. This page is on its way."
              />
            }
          />
          <Route
            path={ROUTES.menu}
            element={
              <ComingSoon
                title="Our menu"
                description="The full menu, from the small plates to the lemon dessert everyone asks after. Until it is here, this week's specials are on the homepage."
              />
            }
          />
          <Route
            path={ROUTES.orderOnline}
            element={
              <ComingSoon
                title="Order online"
                description="Delivery and collection across Chicago. Ordering is not open yet — call us and we will happily take it over the phone."
              />
            }
          />
          <Route
            path={ROUTES.login}
            element={
              <ComingSoon
                title="Log in"
                description="Accounts will let you keep your usual table, your address and your past orders. Not needed to book: reservations are open to everyone."
              />
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
