import React, { useEffect, useRef, useState } from "react";
import Logo from "../../shared/icons/Logo";
import MenuIcon from "../../shared/icons/MenuIcon";
import BasketIcon from "../../shared/icons/BasketIcon";
import Link from "../../shared/ui/link/link";
import navLinks from "../navLinks";
import "./Nav.css";

export default function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef(null);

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

        <a className="nav__logo" href="/" aria-label="Little Lemon — home">
          <Logo alt="" />
        </a>

        <ul
          id="primary-menu"
          className={`nav__links${menuOpen ? " nav__links--open" : ""}`}
        >
          {navLinks.map(({ label, href }) => (
            <li key={href}>
              <Link
                href={href}
                variant="nav"
                current={href === "/"}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <a className="nav__basket" href="/order-online">
          <BasketIcon />
          <span className="visually-hidden">Your basket</span>
        </a>
      </div>
    </nav>
  );
}
