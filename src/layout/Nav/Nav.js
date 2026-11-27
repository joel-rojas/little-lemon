import React, { useEffect, useRef, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import Logo from "../../shared/icons/Logo";
import MenuIcon from "../../shared/icons/MenuIcon";
import BasketIcon from "../../shared/icons/BasketIcon";
import Link from "../../shared/ui/link/link";
import navLinks from "../navLinks";
import ROUTES from "../../app/routes";
import "./Nav.css";

// "/" must match exactly, or it would be current on every page. Every other
// destination also owns its sub-paths, so /reservations/confirmed keeps
// "Reservations" marked as the section the user is in.
function isCurrent(pathname, href) {
  return href === ROUTES.home ? pathname === href : pathname.startsWith(href);
}

export default function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);
  const { pathname } = useLocation();

  // Escape closes the panel and returns focus to the control that opened it,
  // so keyboard users are not stranded at the top of the document.
  useEffect(() => {
    if (!menuOpen) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  // A route change closes the panel. Clicking a link already does this, but
  // Back and Forward do not go through that handler.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <nav className="nav" aria-label="Main">
      <div className="nav__inner container--wide">
        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MenuIcon />
          <span className="visually-hidden">{menuOpen ? "Close menu" : "Open menu"}</span>
        </button>

        <RouterLink
          to={ROUTES.home}
          className="nav__logo"
          aria-label="Little Lemon — home"
        >
          <Logo alt="" />
        </RouterLink>

        <ul
          id="primary-menu"
          className={`nav__links${menuOpen ? " nav__links--open" : ""}`}
        >
          {navLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                variant="nav"
                current={isCurrent(pathname, href)}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <RouterLink to={ROUTES.orderOnline} className="nav__basket">
          <BasketIcon />
          <span className="visually-hidden">Your basket</span>
        </RouterLink>
      </div>
    </nav>
  );
}
